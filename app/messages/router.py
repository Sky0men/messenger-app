from typing import List

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dao import UsersDAO
from app.auth.models import User
from app.dependencies.auth_dep import get_current_user
from app.dependencies.dao_dep import get_session_with_commit, get_session_without_commit
from app.exceptions import ForbiddenException, UserNotFoundException
from app.messages.dao import ConversationsDAO, MessagesDAO
from app.messages.schemas import SConversationInfo, SMessageCreate, SMessageInfo

router = APIRouter()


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
    return SMessageInfo.model_validate(message)


@router.get("/conversations/", response_model=List[SConversationInfo])
async def get_conversations(
    session: AsyncSession = Depends(get_session_without_commit),
    current_user: User = Depends(get_current_user),
) -> list[SConversationInfo]:
    return await ConversationsDAO(session).get_user_conversations(current_user.id)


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
    await messages_dao.mark_as_read(conversation_id, current_user.id)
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
    await messages_dao.mark_as_read(conversation.id, current_user.id)
    return [SMessageInfo.model_validate(message) for message in messages]
