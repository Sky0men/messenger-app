"use client";

import type { UseMutationResult } from "@tanstack/react-query";
import { Input, Modal, Select } from "antd";

import { getUserName } from "../utils";
import type { Conversation, UserPreview } from "../types";
import { GroupForm } from "./GroupModal.styles";

type GroupModalProps = {
  contacts: UserPreview[];
  createGroupMutation: UseMutationResult<Conversation, Error, void, unknown>;
  groupName: string;
  groupParticipantIds: number[];
  isOpen: boolean;
  onChangeGroupName: (value: string) => void;
  onChangeParticipantIds: (value: number[]) => void;
  onClose: () => void;
};

export function GroupModal({
  contacts,
  createGroupMutation,
  groupName,
  groupParticipantIds,
  isOpen,
  onChangeGroupName,
  onChangeParticipantIds,
  onClose,
}: GroupModalProps) {
  return (
    <Modal
      title="Новая группа"
      open={isOpen}
      okText="Создать"
      cancelText="Отмена"
      confirmLoading={createGroupMutation.isPending}
      onOk={() => createGroupMutation.mutate()}
      onCancel={onClose}
      okButtonProps={{
        disabled: groupName.trim().length < 2 || groupParticipantIds.length === 0,
      }}
    >
      <GroupForm>
        <Input
          value={groupName}
          onChange={(event) => onChangeGroupName(event.target.value)}
          placeholder="Название группы"
        />
        <Select
          mode="multiple"
          value={groupParticipantIds}
          onChange={onChangeParticipantIds}
          placeholder="Участники"
          options={contacts.map((contact) => ({
            value: contact.id,
            label: contact.position
              ? `${getUserName(contact)} · ${contact.position}`
              : getUserName(contact),
          }))}
        />
      </GroupForm>
    </Modal>
  );
}
