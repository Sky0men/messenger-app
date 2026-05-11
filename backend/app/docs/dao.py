from sqlalchemy import Select, select, update
from sqlalchemy.orm import selectinload

from app.dao.base import BaseDAO
from app.docs.models import DocAttachment, DocPage
from app.docs.schemas import SDocPageUpdate


class DocPagesDAO(BaseDAO):
    model = DocPage

    async def get_pages(self) -> list[DocPage]:
        query: Select[tuple[DocPage]] = (
            select(DocPage)
            .options(
                selectinload(DocPage.creator),
                selectinload(DocPage.updated_by),
                selectinload(DocPage.attachments).selectinload(DocAttachment.uploaded_by),
            )
            .order_by(DocPage.updated_at.desc(), DocPage.id.desc())
        )
        result = await self._session.execute(query)
        return list(result.scalars().all())

    async def get_page_by_id(self, page_id: int) -> DocPage | None:
        query = (
            select(DocPage)
            .options(
                selectinload(DocPage.creator),
                selectinload(DocPage.updated_by),
                selectinload(DocPage.attachments).selectinload(DocAttachment.uploaded_by),
            )
            .where(DocPage.id == page_id)
        )
        result = await self._session.execute(query)
        return result.scalar_one_or_none()

    async def update_page(
        self,
        page_id: int,
        values: SDocPageUpdate,
        updated_by_id: int,
    ) -> DocPage | None:
        values_dict = values.model_dump(exclude_unset=True)
        values_dict["updated_by_id"] = updated_by_id
        await self._session.execute(
            update(DocPage)
            .where(DocPage.id == page_id)
            .values(**values_dict)
        )
        await self._session.flush()
        return await self.get_page_by_id(page_id)


class DocAttachmentsDAO(BaseDAO):
    model = DocAttachment

    async def add_attachment(
        self,
        page_id: int,
        uploaded_by_id: int,
        file_url: str,
        file_name: str,
        content_type: str,
        size: int,
    ) -> DocAttachment:
        attachment = DocAttachment(
            page_id=page_id,
            uploaded_by_id=uploaded_by_id,
            file_url=file_url,
            file_name=file_name,
            content_type=content_type,
            size=size,
        )
        self._session.add(attachment)
        await self._session.flush()
        await self._session.refresh(attachment, attribute_names=["uploaded_by"])
        return attachment

    async def get_attachment_by_id(self, attachment_id: int) -> DocAttachment | None:
        query = (
            select(DocAttachment)
            .options(selectinload(DocAttachment.uploaded_by))
            .where(DocAttachment.id == attachment_id)
        )
        result = await self._session.execute(query)
        return result.scalar_one_or_none()
