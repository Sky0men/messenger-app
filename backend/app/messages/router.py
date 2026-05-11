from pathlib import Path
from typing import List
from uuid import uuid4

from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile, WebSocket, WebSocketDisconnect, status
from jose import JWTError, jwt
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dao import UsersDAO
from app.auth.models import User
from app.config import settings
from app.dao.database import async_session_maker
from app.dependencies.auth_dep import get_current_user
from app.dependencies.dao_dep import get_session_with_commit, get_session_without_commit
from app.exceptions import ForbiddenException, UserNotFoundException
from app.messages.dao import ConversationsDAO, MessagesDAO
from app.messages.schemas import (
    SConversationInfo,
    SConversationMessageCreate,
    SConversationParticipant,
    SGroupConversationCreate,
    SMessageCreate,
    SMessageForward,
    SMessageInfo,
    SMessageUpdate,
)
from app.messages.ws import manager

router = APIRouter()
MESSAGE_UPLOAD_DIR = Path("app/static/messages")
ALLOWED_ATTACHMENT_TYPES = (
    "image/",
    "video/",
    "audio/",
    "application/pdf",
    "text/",
    "application/zip",
    "application/x-zip-compressed",
    "application/msword",
    "application/vnd.ms-excel",
    "application/vnd.ms-powerpoint",
    "application/vnd.openxmlformats-officedocument.",
    "application/rtf",
)


def is_allowed_attachment(content_type: str | None) -> bool:
    if not content_type:
        return False
    return any(content_type.startswith(item) for item in ALLOWED_ATTACHMENT_TYPES)


async def broadcast_message_event(session: AsyncSession, message: SMessageInfo) -> None:
    participant_ids = await ConversationsDAO(session).get_conversation_participant_ids(
        message.conversation_id,
    )
    await manager.broadcast_to_users(
        participant_ids,
        {
            "type": "message_created",
            "conversation_id": message.conversation_id,
            "message": message.model_dump(mode="json"),
        },
    )


async def broadcast_message_change_event(
    session: AsyncSession,
    message: SMessageInfo,
    event_type: str,
) -> None:
    participant_ids = await ConversationsDAO(session).get_conversation_participant_ids(
        message.conversation_id,
    )
    await manager.broadcast_to_users(
        participant_ids,
        {
            "type": event_type,
            "conversation_id": message.conversation_id,
            "message": message.model_dump(mode="json"),
        },
    )


async def broadcast_conversation_event(
    session: AsyncSession,
    conversation_id: int,
) -> None:
    participant_ids = await ConversationsDAO(session).get_conversation_participant_ids(conversation_id)
    await manager.broadcast_to_users(
        participant_ids,
        {
            "type": "conversation_updated",
            "conversation_id": conversation_id,
        },
    )


async def broadcast_messages_read_event(
    session: AsyncSession,
    conversation_id: int,
    message_ids: list[int],
    reader_id: int,
) -> None:
    if not message_ids:
        return

    participant_ids = await ConversationsDAO(session).get_conversation_participant_ids(conversation_id)
    await manager.broadcast_to_users(
        participant_ids,
        {
            "type": "messages_read",
            "conversation_id": conversation_id,
            "message_ids": message_ids,
            "reader_id": reader_id,
        },
    )


async def get_websocket_user(websocket: WebSocket) -> User | None:
    token = websocket.cookies.get("user_access_token")
    if not token:
        return None

    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        user_id = payload.get("sub")
        if not user_id:
            return None
    except JWTError:
        return None

    async with async_session_maker() as session:
        return await UsersDAO(session).find_one_or_none_by_id(int(user_id))


@router.websocket("/ws/")
async def messages_websocket(websocket: WebSocket) -> None:
    current_user = await get_websocket_user(websocket)
    if not current_user:
        await websocket.close(code=status.WS_1008_POLICY_VIOLATION)
        return

    await manager.connect(current_user.id, websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(current_user.id, websocket)


@router.post("/", response_model=SMessageInfo, status_code=status.HTTP_201_CREATED)
async def send_message(
    message_data: SMessageCreate,
    session: AsyncSession = Depends(get_session_with_commit),
    current_user: User = Depends(get_current_user),
) -> SMessageInfo:
    if message_data.receiver_id == current_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot send a message to yourself",
        )

    receiver = await UsersDAO(session).find_one_or_none_by_id(message_data.receiver_id)
    if not receiver:
        raise UserNotFoundException

    conversation = await ConversationsDAO(session).get_or_create_private_conversation(
        current_user.id,
        receiver.id,
    )
    message = await MessagesDAO(session).add_message(
        conversation_id=conversation.id,
        sender_id=current_user.id,
        text=message_data.text,
    )
    message_info = SMessageInfo.model_validate(message)
    await broadcast_message_event(session, message_info)
    return message_info


@router.post("/{message_id}/attachments/", response_model=SMessageInfo, status_code=status.HTTP_201_CREATED)
async def upload_message_attachment(
    message_id: int,
    file: UploadFile = File(...),
    session: AsyncSession = Depends(get_session_with_commit),
    current_user: User = Depends(get_current_user),
) -> SMessageInfo:
    messages_dao = MessagesDAO(session)
    message = await messages_dao.get_message(message_id)
    if not message:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Message not found")
    if message.sender_id != current_user.id:
        raise ForbiddenException
    if message.is_deleted:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Cannot attach files to deleted message")
    if not is_allowed_attachment(file.content_type):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Unsupported file type")

    content = await file.read()
    if len(content) > 50 * 1024 * 1024:
        raise HTTPException(status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE, detail="File is too large")

    MESSAGE_UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    suffix = Path(file.filename or "attachment").suffix
    stored_name = f"{uuid4().hex}{suffix}"
    file_path = MESSAGE_UPLOAD_DIR / stored_name
    file_path.write_bytes(content)

    await messages_dao.add_attachment(
        message_id=message.id,
        file_url=f"/static/messages/{stored_name}",
        file_name=file.filename or stored_name,
        content_type=file.content_type or "application/octet-stream",
        size=len(content),
    )
    updated_message = await messages_dao.get_message(message.id)
    message_info = SMessageInfo.model_validate(updated_message)
    await broadcast_message_change_event(session, message_info, "message_updated")
    return message_info


@router.patch("/{message_id}/", response_model=SMessageInfo)
async def edit_message(
    message_id: int,
    message_data: SMessageUpdate,
    session: AsyncSession = Depends(get_session_with_commit),
    current_user: User = Depends(get_current_user),
) -> SMessageInfo:
    messages_dao = MessagesDAO(session)
    message = await messages_dao.get_message(message_id)
    if not message:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Message not found")
    if message.sender_id != current_user.id:
        raise ForbiddenException
    if message.is_deleted:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Cannot edit deleted message")

    updated_message = await messages_dao.update_message_text(message_id, message_data.text)
    message_info = SMessageInfo.model_validate(updated_message)
    await broadcast_message_change_event(session, message_info, "message_updated")
    return message_info


@router.delete("/{message_id}/", response_model=SMessageInfo)
async def delete_message(
    message_id: int,
    session: AsyncSession = Depends(get_session_with_commit),
    current_user: User = Depends(get_current_user),
) -> SMessageInfo:
    messages_dao = MessagesDAO(session)
    message = await messages_dao.get_message(message_id)
    if not message:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Message not found")
    if message.sender_id != current_user.id:
        raise ForbiddenException

    deleted_message = await messages_dao.soft_delete_message(message_id)
    message_info = SMessageInfo.model_validate(deleted_message)
    await broadcast_message_change_event(session, message_info, "message_deleted")
    return message_info


@router.post("/{message_id}/forward/", response_model=list[SMessageInfo], status_code=status.HTTP_201_CREATED)
async def forward_message(
    message_id: int,
    forward_data: SMessageForward,
    session: AsyncSession = Depends(get_session_with_commit),
    current_user: User = Depends(get_current_user),
) -> list[SMessageInfo]:
    conversations_dao = ConversationsDAO(session)
    messages_dao = MessagesDAO(session)
    source_message = await messages_dao.get_message(message_id)
    if not source_message:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Message not found")
    if source_message.is_deleted:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Cannot forward deleted message")
    if not await conversations_dao.user_has_access(source_message.conversation_id, current_user.id):
        raise ForbiddenException

    forwarded_messages: list[SMessageInfo] = []
    for conversation_id in sorted(set(forward_data.conversation_ids)):
        if not await conversations_dao.user_has_access(conversation_id, current_user.id):
            raise ForbiddenException
        message = await messages_dao.add_message(
            conversation_id=conversation_id,
            sender_id=current_user.id,
            text=source_message.text,
            forwarded_from_message_id=source_message.id,
        )
        for attachment in source_message.attachments:
            await messages_dao.add_attachment(
                message_id=message.id,
                file_url=attachment.file_url,
                file_name=attachment.file_name,
                content_type=attachment.content_type,
                size=attachment.size,
            )
        forwarded = await messages_dao.get_message(message.id)
        message_info = SMessageInfo.model_validate(forwarded)
        forwarded_messages.append(message_info)
        await broadcast_message_change_event(session, message_info, "message_forwarded")

    return forwarded_messages


@router.get("/contacts/", response_model=List[SConversationParticipant])
async def get_contacts(
    session: AsyncSession = Depends(get_session_without_commit),
    current_user: User = Depends(get_current_user),
) -> list[SConversationParticipant]:
    users = await UsersDAO(session).find_all()
    return [
        SConversationParticipant.model_validate(user)
        for user in users
        if user.id != current_user.id
    ]


@router.get("/conversations/", response_model=List[SConversationInfo])
async def get_conversations(
    session: AsyncSession = Depends(get_session_without_commit),
    current_user: User = Depends(get_current_user),
) -> list[SConversationInfo]:
    return await ConversationsDAO(session).get_user_conversations(current_user.id)


@router.post("/conversations/group/", response_model=SConversationInfo, status_code=status.HTTP_201_CREATED)
async def create_group_conversation(
    group_data: SGroupConversationCreate,
    session: AsyncSession = Depends(get_session_with_commit),
    current_user: User = Depends(get_current_user),
) -> SConversationInfo:
    participant_ids = sorted(set(group_data.participant_ids))
    if current_user.id in participant_ids:
        participant_ids.remove(current_user.id)

    users = await UsersDAO(session).find_all()
    existing_user_ids = {user.id for user in users}
    missing_user_ids = [user_id for user_id in participant_ids if user_id not in existing_user_ids]
    if missing_user_ids:
        raise UserNotFoundException

    conversation = await ConversationsDAO(session).create_group_conversation(
        name=group_data.name,
        owner_id=current_user.id,
        participant_ids=participant_ids,
    )
    conversations = await ConversationsDAO(session).get_user_conversations(current_user.id)
    conversation_info = next(item for item in conversations if item.id == conversation.id)
    await broadcast_conversation_event(session, conversation.id)
    return conversation_info


@router.post("/conversations/{conversation_id}/messages/", response_model=SMessageInfo, status_code=status.HTTP_201_CREATED)
async def send_conversation_message(
    conversation_id: int,
    message_data: SConversationMessageCreate,
    session: AsyncSession = Depends(get_session_with_commit),
    current_user: User = Depends(get_current_user),
) -> SMessageInfo:
    conversations_dao = ConversationsDAO(session)
    if not await conversations_dao.user_has_access(conversation_id, current_user.id):
        raise ForbiddenException

    message = await MessagesDAO(session).add_message(
        conversation_id=conversation_id,
        sender_id=current_user.id,
        text=message_data.text,
    )
    message_info = SMessageInfo.model_validate(message)
    await broadcast_message_event(session, message_info)
    return message_info


@router.get("/conversations/{conversation_id}/", response_model=List[SMessageInfo])
async def get_conversation_messages(
    conversation_id: int,
    limit: int = Query(default=50, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    session: AsyncSession = Depends(get_session_with_commit),
    current_user: User = Depends(get_current_user),
) -> list[SMessageInfo]:
    conversations_dao = ConversationsDAO(session)
    if not await conversations_dao.user_has_access(conversation_id, current_user.id):
        raise ForbiddenException

    messages_dao = MessagesDAO(session)
    messages = await messages_dao.get_conversation_messages(
        conversation_id=conversation_id,
        limit=limit,
        offset=offset,
    )
    read_message_ids = await messages_dao.mark_as_read(conversation_id, current_user.id)
    await broadcast_messages_read_event(
        session,
        conversation_id,
        read_message_ids,
        current_user.id,
    )
    return [SMessageInfo.model_validate(message) for message in messages]


@router.get("/with/{user_id}/", response_model=List[SMessageInfo])
async def get_messages_with_user(
    user_id: int,
    limit: int = Query(default=50, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    session: AsyncSession = Depends(get_session_with_commit),
    current_user: User = Depends(get_current_user),
) -> list[SMessageInfo]:
    if user_id == current_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot open a conversation with yourself",
        )

    receiver = await UsersDAO(session).find_one_or_none_by_id(user_id)
    if not receiver:
        raise UserNotFoundException

    conversation = await ConversationsDAO(session).get_private_conversation(
        current_user.id,
        user_id,
    )
    if not conversation:
        return []

    messages_dao = MessagesDAO(session)
    messages = await messages_dao.get_conversation_messages(
        conversation_id=conversation.id,
        limit=limit,
        offset=offset,
    )
    read_message_ids = await messages_dao.mark_as_read(conversation.id, current_user.id)
    await broadcast_messages_read_event(
        session,
        conversation.id,
        read_message_ids,
        current_user.id,
    )
    return [SMessageInfo.model_validate(message) for message in messages]
