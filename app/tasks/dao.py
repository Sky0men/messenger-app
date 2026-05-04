from sqlalchemy import Select, select
from sqlalchemy.orm import selectinload

from app.dao.base import BaseDAO
from app.tasks.models import Task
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
