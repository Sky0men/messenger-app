from sqlalchemy import Select, func, select, update
from sqlalchemy.orm import aliased, selectinload
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.models import User
from app.dao.base import BaseDAO
from app.messages.models import Conversation, ConversationParticipant, Message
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

    async def get_user_conversations(self, user_id: int) -> list[SConversationInfo]:
        participant_alias = aliased(ConversationParticipant)
        user_participant_alias = aliased(ConversationParticipant)

        query = (
            select(Conversation, User)
            .join(user_participant_alias, user_participant_alias.conversation_id == Conversation.id)
            .join(participant_alias, participant_alias.conversation_id == Conversation.id)
            .join(User, User.id == participant_alias.user_id)
            .where(
                user_participant_alias.user_id == user_id,
                participant_alias.user_id != user_id,
            )
            .order_by(Conversation.updated_at.desc(), Conversation.id.desc())
        )

        result = await self._session.execute(query)
        rows = result.all()
        conversations: list[SConversationInfo] = []

        for conversation, participant in rows:
            last_message = await MessagesDAO(self._session).get_last_message(conversation.id)
            unread_count = await MessagesDAO(self._session).count_unread(conversation.id, user_id)
            conversations.append(
                SConversationInfo(
                    id=conversation.id,
                    participant=SConversationParticipant.model_validate(participant),
                    last_message=SMessageInfo.model_validate(last_message) if last_message else None,
                    unread_count=unread_count,
                )
            )

        return conversations


class MessagesDAO(BaseDAO):
    model = Message

    async def add_message(self, conversation_id: int, sender_id: int, text: str) -> Message:
        message = Message(conversation_id=conversation_id, sender_id=sender_id, text=text)
        self._session.add(message)
        await self._session.flush()

        await self._session.execute(
            update(Conversation)
            .where(Conversation.id == conversation_id)
            .values(updated_at=func.now())
        )
        await self._session.refresh(message, attribute_names=["sender"])
        return message

    async def get_conversation_messages(
        self,
        conversation_id: int,
        limit: int = 50,
        offset: int = 0,
    ) -> list[Message]:
        query: Select[tuple[Message]] = (
            select(Message)
            .options(selectinload(Message.sender))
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
            .options(selectinload(Message.sender))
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

    async def mark_as_read(self, conversation_id: int, user_id: int) -> int:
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
        return result.rowcount
