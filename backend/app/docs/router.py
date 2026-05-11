from pathlib import Path
from typing import List
from uuid import uuid4

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.models import User
from app.dependencies.auth_dep import get_current_user
from app.dependencies.dao_dep import get_session_with_commit, get_session_without_commit
from app.docs.dao import DocAttachmentsDAO, DocPagesDAO
from app.docs.schemas import (
    SDocAttachmentIdFilter,
    SDocAttachmentInfo,
    SDocPageCreate,
    SDocPageCreateDB,
    SDocPageIdFilter,
    SDocPageInfo,
    SDocPageUpdate,
)

router = APIRouter()
DOC_UPLOAD_DIR = Path("app/static/docs")
MAX_DOC_ATTACHMENT_SIZE = 100 * 1024 * 1024


@router.get("/", response_model=List[SDocPageInfo])
async def get_doc_pages(
    session: AsyncSession = Depends(get_session_without_commit),
    _current_user: User = Depends(get_current_user),
) -> list[SDocPageInfo]:
    pages = await DocPagesDAO(session).get_pages()
    return [SDocPageInfo.model_validate(page) for page in pages]


@router.post("/", response_model=SDocPageInfo, status_code=status.HTTP_201_CREATED)
async def create_doc_page(
    page_data: SDocPageCreate,
    session: AsyncSession = Depends(get_session_with_commit),
    current_user: User = Depends(get_current_user),
) -> SDocPageInfo:
    if page_data.parent_id is not None:
        parent = await DocPagesDAO(session).get_page_by_id(page_data.parent_id)
        if not parent:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Parent document page not found")

    page = await DocPagesDAO(session).add(
        SDocPageCreateDB(
            **page_data.model_dump(),
            creator_id=current_user.id,
            updated_by_id=current_user.id,
        ),
    )
    page = await DocPagesDAO(session).get_page_by_id(page.id)
    return SDocPageInfo.model_validate(page)


@router.get("/{page_id}/", response_model=SDocPageInfo)
async def get_doc_page(
    page_id: int,
    session: AsyncSession = Depends(get_session_without_commit),
    _current_user: User = Depends(get_current_user),
) -> SDocPageInfo:
    page = await DocPagesDAO(session).get_page_by_id(page_id)
    if not page:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document page not found")
    return SDocPageInfo.model_validate(page)


@router.patch("/{page_id}/", response_model=SDocPageInfo)
async def update_doc_page(
    page_id: int,
    page_data: SDocPageUpdate,
    session: AsyncSession = Depends(get_session_with_commit),
    current_user: User = Depends(get_current_user),
) -> SDocPageInfo:
    pages_dao = DocPagesDAO(session)
    page = await pages_dao.get_page_by_id(page_id)
    if not page:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document page not found")

    if page_data.parent_id == page_id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Document cannot be its own parent")
    if page_data.parent_id is not None:
        parent = await pages_dao.get_page_by_id(page_data.parent_id)
        if not parent:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Parent document page not found")

    updated_page = await pages_dao.update_page(page_id, page_data, current_user.id)
    return SDocPageInfo.model_validate(updated_page)


@router.delete("/{page_id}/", status_code=status.HTTP_204_NO_CONTENT)
async def delete_doc_page(
    page_id: int,
    session: AsyncSession = Depends(get_session_with_commit),
    _current_user: User = Depends(get_current_user),
) -> None:
    pages_dao = DocPagesDAO(session)
    page = await pages_dao.get_page_by_id(page_id)
    if not page:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document page not found")

    deleted_count = await pages_dao.delete(SDocPageIdFilter(id=page_id))
    if deleted_count == 0:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document page not found")


@router.post(
    "/{page_id}/attachments/",
    response_model=SDocAttachmentInfo,
    status_code=status.HTTP_201_CREATED,
)
async def upload_doc_attachment(
    page_id: int,
    file: UploadFile = File(...),
    session: AsyncSession = Depends(get_session_with_commit),
    current_user: User = Depends(get_current_user),
) -> SDocAttachmentInfo:
    page = await DocPagesDAO(session).get_page_by_id(page_id)
    if not page:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document page not found")

    content = await file.read()
    if len(content) > MAX_DOC_ATTACHMENT_SIZE:
        raise HTTPException(status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE, detail="File is too large")

    DOC_UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    suffix = Path(file.filename or "attachment").suffix
    stored_name = f"{uuid4().hex}{suffix}"
    file_path = DOC_UPLOAD_DIR / stored_name
    file_path.write_bytes(content)

    attachment = await DocAttachmentsDAO(session).add_attachment(
        page_id=page_id,
        uploaded_by_id=current_user.id,
        file_url=f"/static/docs/{stored_name}",
        file_name=file.filename or stored_name,
        content_type=file.content_type or "application/octet-stream",
        size=len(content),
    )
    await DocPagesDAO(session).update_page(
        page_id,
        SDocPageUpdate(content=page.content),
        current_user.id,
    )
    return SDocAttachmentInfo.model_validate(attachment)


@router.delete("/{page_id}/attachments/{attachment_id}/", status_code=status.HTTP_204_NO_CONTENT)
async def delete_doc_attachment(
    page_id: int,
    attachment_id: int,
    session: AsyncSession = Depends(get_session_with_commit),
    _current_user: User = Depends(get_current_user),
) -> None:
    page = await DocPagesDAO(session).get_page_by_id(page_id)
    if not page:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document page not found")

    attachments_dao = DocAttachmentsDAO(session)
    attachment = await attachments_dao.get_attachment_by_id(attachment_id)
    if not attachment or attachment.page_id != page_id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Attachment not found")

    deleted_count = await attachments_dao.delete(SDocAttachmentIdFilter(id=attachment_id))
    if deleted_count == 0:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Attachment not found")
