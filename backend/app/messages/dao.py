from sqlalchemy import Select, func, select, update
from sqlalchemy.orm import aliased, selectinload
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.models import User
from app.dao.base import BaseDAO
from app.messages.models import Conversation, ConversationParticipant, Message, MessageAttachment
from app.messages.schemas import SConversationInfo, SConversationParticipant, SMessageInfo


class ConversationsDAO(BaseDAO):
    model = Conversation

    async def get_private_conversation(self, first_user_id: int, second_user_id: int) -> Conversation | None:
        first_participant = aliased(ConversationParticipant)
        second_participant = aliased(ConversationParticipant)

        query = (
            select(Conversation)
            .join(first_participant, first_participant.conversation_id == Conversation.id)
            .join(second_participant, second_participant.conversation_id == Conversation.id)
            .where(
                Conversation.type == "private",
                first_participant.user_id == first_user_id,
                second_participant.user_id == second_user_id,
            )
        )
        result = await self._session.execute(query)
        return result.scalar_one_or_none()

    async def create_private_conversation(self, first_user_id: int, second_user_id: int) -> Conversation:
        conversation = Conversation(type="private")
        self._session.add(conversation)
        await self._session.flush()
        self._session.add_all(
            [
                ConversationParticipant(conversation_id=conversation.id, user_id=first_user_id),
                ConversationParticipant(conversation_id=conversation.id, user_id=second_user_id),
            ]
        )
        await self._session.flush()
        return conversation

    async def create_group_conversation(
        self,
        name: str,
        owner_id: int,
        participant_ids: list[int],
    ) -> Conversation:
        unique_user_ids = sorted({owner_id, *participant_ids})
        conversation = Conversation(type="group", name=name)
        self._session.add(conversation)
        await self._session.flush()
        self._session.add_all(
            [
                ConversationParticipant(conversation_id=conversation.id, user_id=user_id)
                for user_id in unique_user_ids
            ]
        )
        await self._session.flush()
        return conversation

    async def get_or_create_private_conversation(self, first_user_id: int, second_user_id: int) -> Conversation:
        conversation = await self.get_private_conversation(first_user_id, second_user_id)
        if conversation:
            return conversation
        return await self.create_private_conversation(first_user_id, second_user_id)

    async def user_has_access(self, conversation_id: int, user_id: int) -> bool:
        query = select(ConversationParticipant.id).where(
            ConversationParticipant.conversation_id == conversation_id,
            ConversationParticipant.user_id == user_id,
        )
        result = await self._session.execute(query)
        return result.scalar_one_or_none() is not None

    async def get_conversation_participant_ids(self, conversation_id: int) -> list[int]:
        query = select(ConversationParticipant.user_id).where(
            ConversationParticipant.conversation_id == conversation_id,
        )
        result = await self._session.execute(query)
        return list(result.scalars().all())

    async def get_user_conversations(self, user_id: int) -> list[SConversationInfo]:
        query = (
            select(Conversation)
            .join(ConversationParticipant, ConversationParticipant.conversation_id == Conversation.id)
            .options(selectinload(Conversation.participants).selectinload(ConversationParticipant.user))
            .where(ConversationParticipant.user_id == user_id)
            .order_by(Conversation.updated_at.desc(), Conversation.id.desc())
        )

        result = await self._session.execute(query)
        conversations_rows = list(result.scalars().unique().all())
        conversations: list[SConversationInfo] = []

        for conversation in conversations_rows:
            other_participants = [
                participant.user
                for participant in conversation.participants
                if participant.user_id != user_id
            ]
            last_message = await MessagesDAO(self._session).get_last_message(conversation.id)
            unread_count = await MessagesDAO(self._session).count_unread(conversation.id, user_id)
            conversations.append(
                SConversationInfo(
                    id=conversation.id,
                    type=conversation.type,
                    name=conversation.name,
                    participant=(
                        SConversationParticipant.model_validate(other_participants[0])
                        if conversation.type == "private" and other_participants
                        else None
                    ),
                    participants=[
                        SConversationParticipant.model_validate(participant)
                        for participant in other_participants
                    ],
                    last_message=SMessageInfo.model_validate(last_message) if last_message else None,
                    unread_count=unread_count,
                )
            )

        return conversations


class MessagesDAO(BaseDAO):
    model = Message

    async def add_message(
        self,
        conversation_id: int,
        sender_id: int,
        text: str,
        forwarded_from_message_id: int | None = None,
    ) -> Message:
        message = Message(
            conversation_id=conversation_id,
            sender_id=sender_id,
            text=text,
            forwarded_from_message_id=forwarded_from_message_id,
        )
        self._session.add(message)
        await self._session.flush()

        await self._session.execute(
            update(Conversation)
            .where(Conversation.id == conversation_id)
            .values(updated_at=func.now())
        )
        return await self.get_message(message.id)

    async def add_attachment(
        self,
        message_id: int,
        file_url: str,
        file_name: str,
        content_type: str,
        size: int,
    ) -> MessageAttachment:
        attachment = MessageAttachment(
            message_id=message_id,
            file_url=file_url,
            file_name=file_name,
            content_type=content_type,
            size=size,
        )
        self._session.add(attachment)
        await self._session.flush()
        return attachment

    async def get_message(self, message_id: int) -> Message | None:
        query = (
            select(Message)
            .options(
                selectinload(Message.sender),
                selectinload(Message.attachments),
                selectinload(Message.forwarded_from_message).selectinload(Message.sender),
            )
            .where(Message.id == message_id)
        )
        result = await self._session.execute(query)
        return result.scalar_one_or_none()

    async def update_message_text(self, message_id: int, text: str) -> Message | None:
        await self._session.execute(
            update(Message)
            .where(Message.id == message_id)
            .values(text=text, is_edited=True, edited_at=func.now())
        )
        await self._session.flush()
        return await self.get_message(message_id)

    async def soft_delete_message(self, message_id: int) -> Message | None:
        await self._session.execute(
            update(Message)
            .where(Message.id == message_id)
            .values(text="", is_deleted=True, deleted_at=func.now())
        )
        await self._session.flush()
        return await self.get_message(message_id)

    async def get_conversation_messages(
        self,
        conversation_id: int,
        limit: int = 50,
        offset: int = 0,
    ) -> list[Message]:
        query: Select[tuple[Message]] = (
            select(Message)
            .options(
                selectinload(Message.sender),
                selectinload(Message.attachments),
                selectinload(Message.forwarded_from_message).selectinload(Message.sender),
            )
            .where(Message.conversation_id == conversation_id)
            .order_by(Message.created_at.asc(), Message.id.asc())
            .offset(offset)
            .limit(limit)
        )
        result = await self._session.execute(query)
        return list(result.scalars().all())

    async def get_last_message(self, conversation_id: int) -> Message | None:
        query = (
            select(Message)
            .options(
                selectinload(Message.sender),
                selectinload(Message.attachments),
                selectinload(Message.forwarded_from_message).selectinload(Message.sender),
            )
            .where(Message.conversation_id == conversation_id)
            .order_by(Message.created_at.desc(), Message.id.desc())
            .limit(1)
        )
        result = await self._session.execute(query)
        return result.scalar_one_or_none()

    async def count_unread(self, conversation_id: int, user_id: int) -> int:
        query = select(func.count(Message.id)).where(
            Message.conversation_id == conversation_id,
            Message.sender_id != user_id,
            Message.is_read.is_(False),
        )
        result = await self._session.execute(query)
        return result.scalar_one()

    async def mark_as_read(self, conversation_id: int, user_id: int) -> list[int]:
        message_ids_query = select(Message.id).where(
            Message.conversation_id == conversation_id,
            Message.sender_id != user_id,
            Message.is_read.is_(False),
        )
        message_ids_result = await self._session.execute(message_ids_query)
        message_ids = list(message_ids_result.scalars().all())

        query = (
            update(Message)
            .where(
                Message.conversation_id == conversation_id,
                Message.sender_id != user_id,
                Message.is_read.is_(False),
            )
            .values(is_read=True)
        )
        result = await self._session.execute(query)
        await self._session.flush()
        return message_ids
