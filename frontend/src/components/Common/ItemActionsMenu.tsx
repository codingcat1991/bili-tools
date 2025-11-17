import { IconButton, HStack } from "@chakra-ui/react"
import { FaExchangeAlt } from "react-icons/fa"
import { FiTrash2, FiSend } from "react-icons/fi"
import { useState } from "react"
import type { ItemPublic } from "@/client"
import {
  DialogBody,
  DialogCloseTrigger,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
  DialogActionTrigger,
} from "../ui/dialog"
import {
  Button,
  ButtonGroup,
  Input,
  Text,
  VStack,
} from "@chakra-ui/react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { type SubmitHandler, useForm } from "react-hook-form"
import useCustomToast from "@/hooks/useCustomToast"
import { handleError } from "@/utils"
import { ItemsService, type ApiError, type ItemUpdate } from "@/client"
import { Field } from "../ui/field"
import { Checkbox } from "../ui/checkbox"

interface ItemActionsMenuProps {
  item: ItemPublic
}

// 定义一个与ItemCreate相似但不包含youtube_url的接口
interface ItemEdit extends Omit<ItemUpdate, "title" | "description"> {
  title: string | null;
  description: string | null;
  cover: boolean;
  partition: string;
  tags: string | null;
  schedule: string | null;
  collection: string | null;
  subtitle: boolean;
}

// 添加发布功能的类型定义
type PublishItemData = {
  id: string;
  requestBody: ItemUpdate;
};

export const ItemActionsMenu = ({ item }: ItemActionsMenuProps) => {
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [isPublishOpen, setIsPublishOpen] = useState(false)
  const queryClient = useQueryClient()
  const { showSuccessToast, showErrorToast } = useCustomToast()

  // Edit form setup
  const {
    register: registerEdit,
    handleSubmit: handleEditSubmit,
    reset: resetEdit,
    formState: { errors: editErrors, isSubmitting: isEditSubmitting },
  } = useForm<ItemEdit>({
    mode: "onBlur",
    criteriaMode: "all",
    defaultValues: {
      title: item.title || null,
      description: item.description || null,
      cover: true,
      partition: "知识",
      tags: null,
      schedule: null,
      collection: null,
      subtitle: false
    },
  })

  // Delete form setup
  const {
    handleSubmit: handleDeleteSubmit,
    formState: { isSubmitting: isDeleteSubmitting },
  } = useForm()

  // Publish form setup
  const {
    handleSubmit: handlePublishSubmit,
    formState: { isSubmitting: isPublishSubmitting },
  } = useForm()

  const editMutation = useMutation({
    mutationFn: (data: ItemEdit) => {
      const updateData: ItemUpdate = {
        youtube_url: data.youtube_url,
        title: data.title,
        description: data.description,
        cover: data.cover,
        partition: data.partition,
        // tags: data.tags,
        schedule: data.schedule,
        collection: data.collection,
        subtitle: data.subtitle,
      }
      return ItemsService.updateItem({ id: item.id, requestBody: updateData })
    },
    onSuccess: () => {
      showSuccessToast("Item updated successfully.")
      resetEdit()
      setIsEditOpen(false)
    },
    onError: (err: ApiError) => {
      handleError(err)
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["items"] })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => ItemsService.deleteItem({ id }),
    onSuccess: () => {
      showSuccessToast("The item was deleted successfully")
      setIsDeleteOpen(false)
    },
    onError: () => {
      showErrorToast("An error occurred while deleting the item")
    },
    onSettled: () => {
      queryClient.invalidateQueries()
    },
  })

  const publishMutation = useMutation({
    mutationFn: (data: PublishItemData) => ItemsService.publishItem(data),
    onSuccess: () => {
      showSuccessToast("The item was published successfully")
      setIsPublishOpen(false)
      queryClient.invalidateQueries({ queryKey: ["items"] })
    },
    onError: () => {
      showErrorToast("An error occurred while publishing the item")
    },
  })

  const onEditSubmit: SubmitHandler<ItemEdit> = async (data) => {
    editMutation.mutate(data)
  }

  const onDeleteSubmit = async () => {
    deleteMutation.mutate(item.id)
  }

  const onPublishSubmit = async () => {
    // 发布时可以传递空的更新数据
    const publishData: PublishItemData = {
      id: item.id,
      requestBody: item
    }
    publishMutation.mutate(publishData)
  }

  return (
    <>
      <HStack>
        <DialogRoot open={isEditOpen} onOpenChange={({ open }) => setIsEditOpen(open)}>
          <DialogTrigger asChild>
            <IconButton
              variant="ghost"
              aria-label="Edit item"
            >
              <FaExchangeAlt fontSize="16px" />
            </IconButton>
          </DialogTrigger>
          <DialogContent>
            <form onSubmit={handleEditSubmit(onEditSubmit)}>
              <DialogHeader>
                <DialogTitle>Edit Item</DialogTitle>
              </DialogHeader>
              <DialogBody>
                <Text mb={4}>Update the item details below.</Text>
                <VStack gap={4}>
                  <Field label="YouTube Url">
                    <Text
                      color="blue.500"
                      fontWeight="medium"
                      wordBreak="break-all"
                    >
                      {item.youtube_url}
                    </Text>
                    <Text
                      fontSize="sm"
                      color="gray.500"
                      mt={1}
                    >
                      YouTube URL cannot be edited
                    </Text>
                  </Field>

                  <Field
                    invalid={!!editErrors.title}
                    errorText={editErrors.title?.message}
                    label="Title"
                  >
                    <Input
                      {...registerEdit("title")}
                      placeholder="Title"
                      type="text"
                    />
                  </Field>

                  <Field
                    invalid={!!editErrors.description}
                    errorText={editErrors.description?.message}
                    label="Description"
                  >
                    <Input
                      {...registerEdit("description")}
                      placeholder="Description"
                      type="text"
                    />
                  </Field>

                  <Field
                    invalid={!!editErrors.partition}
                    errorText={editErrors.partition?.message}
                    label="Partition"
                  >
                    <Input
                      {...registerEdit("partition")}
                      placeholder="Partition"
                      type="text"
                    />
                  </Field>

                  <Field
                    invalid={!!editErrors.tags}
                    errorText={editErrors.tags?.message}
                    label="Tags"
                  >
                    <Input
                      {...registerEdit("tags")}
                      placeholder="Tags, 多个用逗号分割"
                      type="text"
                    />
                  </Field>

                  <Field
                    invalid={!!editErrors.schedule}
                    errorText={editErrors.schedule?.message}
                    label="Schedule"
                  >
                    <Input
                      {...registerEdit("schedule")}
                      placeholder="Schedule"
                      type="datetime-local"
                    />
                  </Field>

                  <Field
                    invalid={!!editErrors.collection}
                    errorText={editErrors.collection?.message}
                    label="Collection"
                  >
                    <Input
                      {...registerEdit("collection")}
                      placeholder="Collection"
                      type="text"
                    />
                  </Field>

                  <Field label="Cover">
                    <Checkbox {...registerEdit("cover")}>
                      Cover
                    </Checkbox>
                  </Field>

                  <Field label="Subtitle">
                    <Checkbox {...registerEdit("subtitle")}>
                      Subtitle
                    </Checkbox>
                  </Field>
                </VStack>
              </DialogBody>

              <DialogFooter gap={2}>
                <ButtonGroup>
                  <DialogActionTrigger asChild>
                    <Button
                      variant="subtle"
                      colorPalette="gray"
                      disabled={isEditSubmitting}
                    >
                      Cancel
                    </Button>
                  </DialogActionTrigger>
                  <Button variant="solid" type="submit" loading={isEditSubmitting}>
                    Save
                  </Button>
                </ButtonGroup>
              </DialogFooter>
            </form>
            <DialogCloseTrigger />
          </DialogContent>
        </DialogRoot>

        <DialogRoot open={isDeleteOpen} onOpenChange={({ open }) => setIsDeleteOpen(open)} role="alertdialog">
          <DialogTrigger asChild>
            <IconButton
              variant="ghost"
              colorPalette="red"
              aria-label="Delete item"
            >
              <FiTrash2 fontSize="16px" />
            </IconButton>
          </DialogTrigger>
          <DialogContent>
            <form onSubmit={handleDeleteSubmit(onDeleteSubmit)}>
              <DialogHeader>
                <DialogTitle>Delete Item</DialogTitle>
              </DialogHeader>
              <DialogBody>
                <Text mb={4}>
                  This item will be permanently deleted. Are you sure? You will not
                  be able to undo this action.
                </Text>
              </DialogBody>

              <DialogFooter gap={2}>
                <ButtonGroup>
                  <DialogActionTrigger asChild>
                    <Button
                      variant="subtle"
                      colorPalette="gray"
                      disabled={isDeleteSubmitting}
                    >
                      Cancel
                    </Button>
                  </DialogActionTrigger>
                  <Button
                    variant="solid"
                    colorPalette="red"
                    type="submit"
                    loading={isDeleteSubmitting}
                  >
                    Delete
                  </Button>
                </ButtonGroup>
              </DialogFooter>
            </form>
            <DialogCloseTrigger />
          </DialogContent>
        </DialogRoot>

        <DialogRoot open={isPublishOpen} onOpenChange={({ open }) => setIsPublishOpen(open)} role="alertdialog">
          <DialogTrigger asChild>
            <IconButton
              variant="ghost"
              colorPalette="blue"
              aria-label="Publish item"
            >
              <FiSend fontSize="16px" />
            </IconButton>
          </DialogTrigger>
          <DialogContent>
            <form onSubmit={handlePublishSubmit(onPublishSubmit)}>
              <DialogHeader>
                <DialogTitle>Publish Item</DialogTitle>
              </DialogHeader>
              <DialogBody>
                <Text mb={4}>
                  Are you sure you want to publish this item? This action will make the item publicly available.
                </Text>
              </DialogBody>

              <DialogFooter gap={2}>
                <ButtonGroup>
                  <DialogActionTrigger asChild>
                    <Button
                      variant="subtle"
                      colorPalette="gray"
                      disabled={isPublishSubmitting}
                    >
                      Cancel
                    </Button>
                  </DialogActionTrigger>
                  <Button
                    variant="solid"
                    colorPalette="blue"
                    type="submit"
                    loading={isPublishSubmitting}
                  >
                    Publish
                  </Button>
                </ButtonGroup>
              </DialogFooter>
            </form>
            <DialogCloseTrigger />
          </DialogContent>
        </DialogRoot>
      </HStack>
    </>
  )
}