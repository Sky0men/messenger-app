from typing import List

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dao import UsersDAO
from app.auth.models import User
from app.dependencies.auth_dep import get_current_admin_user, get_current_user
from app.dependencies.dao_dep import get_session_with_commit, get_session_without_commit
from app.exceptions import TaskNotFoundException, UserNotFoundException
from app.tasks.dao import TasksDAO
from app.tasks.schemas import (
    STaskCreate,
    STaskCreateDB,
    STaskFilter,
    STaskIdFilter,
    STaskInfo,
    STaskStatusUpdate,
    STaskUpdate,
    TaskStatus,
)

router = APIRouter()


@router.post("/", response_model=STaskInfo, status_code=status.HTTP_201_CREATED)
async def create_task(
    task_data: STaskCreate,
    session: AsyncSession = Depends(get_session_with_commit),
    current_user: User = Depends(get_current_user),
) -> STaskInfo:
    assignee = await UsersDAO(session).find_one_or_none_by_id(task_data.assignee_id)
    if not assignee:
        raise UserNotFoundException

    task_payload = task_data.model_dump()
    task_payload["status"] = task_data.status.value
    task_payload["creator_id"] = current_user.id

    task = await TasksDAO(session).add(STaskCreateDB(**task_payload))
    task = await TasksDAO(session).get_task_by_id(task.id)
    return STaskInfo.model_validate(task)


@router.get("/", response_model=List[STaskInfo])
async def get_tasks(
    assignee_id: int | None = Query(default=None, gt=0),
    creator_id: int | None = Query(default=None, gt=0),
    status_filter: TaskStatus | None = Query(default=None, alias="status"),
    limit: int = Query(default=100, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
    session: AsyncSession = Depends(get_session_without_commit),
    _current_user: User = Depends(get_current_admin_user),
) -> list[STaskInfo]:
    filters = STaskFilter(
        assignee_id=assignee_id,
        creator_id=creator_id,
        status=status_filter,
    )
    tasks = await TasksDAO(session).get_tasks(filters=filters, limit=limit, offset=offset)
    return [STaskInfo.model_validate(task) for task in tasks]


@router.get("/my/", response_model=List[STaskInfo])
async def get_my_tasks(
    status_filter: TaskStatus | None = Query(default=None, alias="status"),
    limit: int = Query(default=100, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
    session: AsyncSession = Depends(get_session_without_commit),
    current_user: User = Depends(get_current_user),
) -> list[STaskInfo]:
    filters = STaskFilter(assignee_id=current_user.id, status=status_filter)
    tasks = await TasksDAO(session).get_tasks(filters=filters, limit=limit, offset=offset)
    return [STaskInfo.model_validate(task) for task in tasks]


@router.get("/{task_id}/", response_model=STaskInfo)
async def get_task(
    task_id: int,
    session: AsyncSession = Depends(get_session_without_commit),
    _current_user: User = Depends(get_current_admin_user),
) -> STaskInfo:
    task = await TasksDAO(session).get_task_by_id(task_id)
    if not task:
        raise TaskNotFoundException
    return STaskInfo.model_validate(task)


@router.patch("/{task_id}/", response_model=STaskInfo)
async def update_task(
    task_id: int,
    task_data: STaskUpdate,
    session: AsyncSession = Depends(get_session_with_commit),
    _current_user: User = Depends(get_current_admin_user),
) -> STaskInfo:
    tasks_dao = TasksDAO(session)
    task = await tasks_dao.get_task_by_id(task_id)
    if not task:
        raise TaskNotFoundException

    if task_data.assignee_id is not None:
        assignee = await UsersDAO(session).find_one_or_none_by_id(task_data.assignee_id)
        if not assignee:
            raise UserNotFoundException

    await tasks_dao.update(STaskIdFilter(id=task_id), task_data)
    updated_task = await tasks_dao.get_task_by_id(task_id)
    return STaskInfo.model_validate(updated_task)


@router.patch("/{task_id}/status/", response_model=STaskInfo)
async def update_task_status(
    task_id: int,
    status_data: STaskStatusUpdate,
    session: AsyncSession = Depends(get_session_with_commit),
    _current_user: User = Depends(get_current_admin_user),
) -> STaskInfo:
    tasks_dao = TasksDAO(session)
    task = await tasks_dao.get_task_by_id(task_id)
    if not task:
        raise TaskNotFoundException

    await tasks_dao.update(STaskIdFilter(id=task_id), STaskUpdate(status=status_data.status))
    updated_task = await tasks_dao.get_task_by_id(task_id)
    return STaskInfo.model_validate(updated_task)


@router.delete("/{task_id}/", status_code=status.HTTP_204_NO_CONTENT)
async def delete_task(
    task_id: int,
    session: AsyncSession = Depends(get_session_with_commit),
    _current_user: User = Depends(get_current_admin_user),
) -> None:
    deleted_count = await TasksDAO(session).delete(STaskIdFilter(id=task_id))
    if deleted_count == 0:
        raise TaskNotFoundException
