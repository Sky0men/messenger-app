from sqlalchemy import Select, or_, select, update
from sqlalchemy.orm import selectinload

from app.dao.base import BaseDAO
from app.tasks.models import Task, TaskComment
from app.tasks.schemas import STaskFilter


class TasksDAO(BaseDAO):
    model = Task

    async def get_task_by_id(self, task_id: int) -> Task | None:
        query = (
            select(Task)
            .options(selectinload(Task.assignee), selectinload(Task.creator))
            .where(Task.id == task_id)
        )
        result = await self._session.execute(query)
        return result.scalar_one_or_none()

    async def get_tasks(
        self,
        filters: STaskFilter | None = None,
        limit: int = 100,
        offset: int = 0,
    ) -> list[Task]:
        filter_dict = filters.model_dump(exclude_unset=True, exclude_none=True) if filters else {}
        query: Select[tuple[Task]] = (
            select(Task)
            .options(selectinload(Task.assignee), selectinload(Task.creator))
            .filter_by(**filter_dict)
            .order_by(Task.created_at.desc(), Task.id.desc())
            .offset(offset)
            .limit(limit)
        )
        result = await self._session.execute(query)
        return list(result.scalars().all())


class TaskCommentsDAO(BaseDAO):
    model = TaskComment

    async def get_task_comment_by_id(self, comment_id: int) -> TaskComment | None:
        query = (
            select(TaskComment)
            .options(selectinload(TaskComment.author))
            .where(TaskComment.id == comment_id)
        )
        result = await self._session.execute(query)
        return result.scalar_one_or_none()

    async def get_task_comments(self, task_id: int) -> list[TaskComment]:
        query: Select[tuple[TaskComment]] = (
            select(TaskComment)
            .options(selectinload(TaskComment.author))
            .where(TaskComment.task_id == task_id)
            .order_by(TaskComment.created_at.asc(), TaskComment.id.asc())
        )
        result = await self._session.execute(query)
        return list(result.scalars().all())

    async def add_comment(self, task_id: int, author_id: int, text: str) -> TaskComment:
        comment = TaskComment(task_id=task_id, author_id=author_id, text=text)
        self._session.add(comment)
        await self._session.flush()
        await self._session.refresh(comment, attribute_names=["author"])
        return comment

    async def update_comment_text(self, comment_id: int, text: str) -> TaskComment | None:
        await self._session.execute(
            update(TaskComment)
            .where(TaskComment.id == comment_id)
            .values(text=text)
        )
        await self._session.flush()
        return await self.get_task_comment_by_id(comment_id)

    async def get_tasks_related_to_user(
        self,
        user_id: int,
        status: str | None = None,
        limit: int = 100,
        offset: int = 0,
    ) -> list[Task]:
        query: Select[tuple[Task]] = (
            select(Task)
            .options(selectinload(Task.assignee), selectinload(Task.creator))
            .where(or_(Task.assignee_id == user_id, Task.creator_id == user_id))
            .order_by(Task.created_at.desc(), Task.id.desc())
            .offset(offset)
            .limit(limit)
        )
        if status is not None:
            query = query.where(Task.status == status)

        result = await self._session.execute(query)
        return list(result.scalars().all())
