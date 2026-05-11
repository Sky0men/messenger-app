from typing import List

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dao import UsersDAO
from app.auth.models import User
from app.dependencies.auth_dep import get_current_admin_user, get_current_user
from app.dependencies.dao_dep import get_session_with_commit, get_session_without_commit
from app.exceptions import ForbiddenException, TaskNotFoundException, UserNotFoundException
from app.messages.ws import manager
from app.tasks.dao import TaskCommentsDAO, TasksDAO
from app.tasks.schemas import (
    STaskCommentCreate,
    STaskCommentIdFilter,
    STaskCommentInfo,
    STaskCommentUpdate,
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


async def broadcast_task_event(
    session: AsyncSession,
    event_type: str,
    task: STaskInfo,
) -> None:
    users = await UsersDAO(session).find_all()
    await manager.broadcast_to_users(
        [user.id for user in users],
        {
            "type": event_type,
            "task_id": task.id,
            "task": task.model_dump(mode="json"),
        },
    )


async def broadcast_task_comment_event(
    session: AsyncSession,
    event_type: str,
    comment: STaskCommentInfo,
) -> None:
    users = await UsersDAO(session).find_all()
    await manager.broadcast_to_users(
        [user.id for user in users],
        {
            "type": event_type,
            "task_id": comment.task_id,
            "comment": comment.model_dump(mode="json"),
        },
    )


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
    task_info = STaskInfo.model_validate(task)
    await broadcast_task_event(session, "task_created", task_info)
    return task_info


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
    tasks = await TasksDAO(session).get_tasks_related_to_user(
        user_id=current_user.id,
        status=status_filter.value if status_filter else None,
        limit=limit,
        offset=offset,
    )
    return [STaskInfo.model_validate(task) for task in tasks]


@router.get("/workspace/", response_model=List[STaskInfo])
async def get_workspace_tasks(
    status_filter: TaskStatus | None = Query(default=None, alias="status"),
    limit: int = Query(default=100, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
    session: AsyncSession = Depends(get_session_without_commit),
    _current_user: User = Depends(get_current_user),
) -> list[STaskInfo]:
    filters = STaskFilter(status=status_filter)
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
    _current_user: User = Depends(get_current_user),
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
    task_info = STaskInfo.model_validate(updated_task)
    await broadcast_task_event(session, "task_updated", task_info)
    return task_info


@router.patch("/{task_id}/status/", response_model=STaskInfo)
async def update_task_status(
    task_id: int,
    status_data: STaskStatusUpdate,
    session: AsyncSession = Depends(get_session_with_commit),
    current_user: User = Depends(get_current_user),
) -> STaskInfo:
    tasks_dao = TasksDAO(session)
    task = await tasks_dao.get_task_by_id(task_id)
    if not task:
        raise TaskNotFoundException

    await tasks_dao.update(STaskIdFilter(id=task_id), STaskUpdate(status=status_data.status))
    updated_task = await tasks_dao.get_task_by_id(task_id)
    task_info = STaskInfo.model_validate(updated_task)
    await broadcast_task_event(session, "task_updated", task_info)
    return task_info


@router.get("/{task_id}/comments/", response_model=List[STaskCommentInfo])
async def get_task_comments(
    task_id: int,
    session: AsyncSession = Depends(get_session_without_commit),
    _current_user: User = Depends(get_current_user),
) -> list[STaskCommentInfo]:
    task = await TasksDAO(session).get_task_by_id(task_id)
    if not task:
        raise TaskNotFoundException

    comments = await TaskCommentsDAO(session).get_task_comments(task_id)
    return [STaskCommentInfo.model_validate(comment) for comment in comments]


@router.post("/{task_id}/comments/", response_model=STaskCommentInfo, status_code=status.HTTP_201_CREATED)
async def create_task_comment(
    task_id: int,
    comment_data: STaskCommentCreate,
    session: AsyncSession = Depends(get_session_with_commit),
    current_user: User = Depends(get_current_user),
) -> STaskCommentInfo:
    task = await TasksDAO(session).get_task_by_id(task_id)
    if not task:
        raise TaskNotFoundException

    comment = await TaskCommentsDAO(session).add_comment(
        task_id=task_id,
        author_id=current_user.id,
        text=comment_data.text,
    )
    comment_info = STaskCommentInfo.model_validate(comment)
    await broadcast_task_comment_event(session, "task_comment_created", comment_info)
    return comment_info


@router.patch("/{task_id}/comments/{comment_id}/", response_model=STaskCommentInfo)
async def update_task_comment(
    task_id: int,
    comment_id: int,
    comment_data: STaskCommentUpdate,
    session: AsyncSession = Depends(get_session_with_commit),
    current_user: User = Depends(get_current_user),
) -> STaskCommentInfo:
    task = await TasksDAO(session).get_task_by_id(task_id)
    if not task:
        raise TaskNotFoundException

    comments_dao = TaskCommentsDAO(session)
    comment = await comments_dao.get_task_comment_by_id(comment_id)
    if not comment or comment.task_id != task_id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Comment not found")
    if comment.author_id != current_user.id:
        raise ForbiddenException

    updated_comment = await comments_dao.update_comment_text(comment_id, comment_data.text)
    comment_info = STaskCommentInfo.model_validate(updated_comment)
    await broadcast_task_comment_event(session, "task_comment_updated", comment_info)
    return comment_info


@router.delete("/{task_id}/comments/{comment_id}/", status_code=status.HTTP_204_NO_CONTENT)
async def delete_task_comment(
    task_id: int,
    comment_id: int,
    session: AsyncSession = Depends(get_session_with_commit),
    current_user: User = Depends(get_current_user),
) -> None:
    task = await TasksDAO(session).get_task_by_id(task_id)
    if not task:
        raise TaskNotFoundException

    comments_dao = TaskCommentsDAO(session)
    comment = await comments_dao.get_task_comment_by_id(comment_id)
    if not comment or comment.task_id != task_id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Comment not found")
    if comment.author_id != current_user.id:
        raise ForbiddenException

    comment_info = STaskCommentInfo.model_validate(comment)
    deleted_count = await comments_dao.delete(STaskCommentIdFilter(id=comment_id))
    if deleted_count == 0:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Comment not found")
    await broadcast_task_comment_event(session, "task_comment_deleted", comment_info)


@router.delete("/{task_id}/", status_code=status.HTTP_204_NO_CONTENT)
async def delete_task(
    task_id: int,
    session: AsyncSession = Depends(get_session_with_commit),
    _current_user: User = Depends(get_current_user),
) -> None:
    tasks_dao = TasksDAO(session)
    task = await tasks_dao.get_task_by_id(task_id)
    if not task:
        raise TaskNotFoundException

    task_info = STaskInfo.model_validate(task)
    deleted_count = await tasks_dao.delete(STaskIdFilter(id=task_id))
    if deleted_count == 0:
        raise TaskNotFoundException
    await broadcast_task_event(session, "task_deleted", task_info)
