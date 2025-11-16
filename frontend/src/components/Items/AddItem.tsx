import {
    Button,
    DialogActionTrigger,
    DialogTitle,
    Input,
    Text,
    VStack,
} from "@chakra-ui/react"
import {useMutation, useQueryClient} from "@tanstack/react-query"
import {useState} from "react"
import {type SubmitHandler, useForm} from "react-hook-form"
import {FaPlus} from "react-icons/fa"

import {type ItemCreate, ItemsService} from "@/client"
import type {ApiError} from "@/client/core/ApiError"
import useCustomToast from "@/hooks/useCustomToast"
import {handleError} from "@/utils"
import {
    DialogBody,
    DialogCloseTrigger,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogRoot,
    DialogTrigger,
} from "../ui/dialog"
import {Field} from "../ui/field"
import {Checkbox} from "../ui/checkbox"

const AddItem = () => {
    const [isOpen, setIsOpen] = useState(false)
    const queryClient = useQueryClient()
    const {showSuccessToast} = useCustomToast()
    const {
        register,
        handleSubmit,
        reset,
        setValue,
        formState: {errors, isValid, isSubmitting},
    } = useForm<ItemCreate>({
        mode: "onBlur",
        criteriaMode: "all",
        defaultValues: {
            youtube_url: "",
            cover: true,
            title: null,
            partition: "知识",
            tags: null,
            description: null,
            schedule: null,
            collection: null,
            subtitle: false
        },
    })

    const handleYouTubeUrlBlur = async (e: React.FocusEvent<HTMLInputElement>) => {
        const url = e.target.value;
        if (url) {
            try {
                // 使用GET方法调用，参数作为查询参数传递
                const response: any = await ItemsService.extractVideoTitle({ youtubeUrl: url });
                if (response.title) {
                    setValue("title", response.title, { shouldValidate: true });
                }
            } catch (error) {
                console.error("Error extracting title:", error);
            }
        }
    };

    const mutation = useMutation({
        mutationFn: (data: ItemCreate) =>
            ItemsService.createItem({requestBody: data}),
        onSuccess: () => {
            showSuccessToast("Item created successfully.")
            reset()
            setIsOpen(false)
        },
        onError: (err: ApiError) => {
            handleError(err)
        },
        onSettled: () => {
            queryClient.invalidateQueries({queryKey: ["items"]})
        },
    })

    const onSubmit: SubmitHandler<ItemCreate> = (data) => {
        mutation.mutate(data)
    }

    return (
        <DialogRoot
            size={{base: "xs", md: "md"}}
            placement="center"
            open={isOpen}
            onOpenChange={({open}) => setIsOpen(open)}
        >
            <DialogTrigger asChild>
                <Button value="add-item" my={4}>
                    <FaPlus fontSize="16px"/>
                    Add Item
                </Button>
            </DialogTrigger>
            <DialogContent>
                <form onSubmit={handleSubmit(onSubmit)}>
                    <DialogHeader>
                        <DialogTitle>Add Item</DialogTitle>
                    </DialogHeader>
                    <DialogBody>
                        <Text mb={4}>Fill in the details to add a new item.</Text>
                        <VStack gap={4}>
                            <Field
                                required
                                invalid={!!errors.youtube_url}
                                errorText={errors.youtube_url?.message}
                                label="YouTube Url"
                            >
                                <Input
                                    {...register("youtube_url", {
                                        required: "YouTube Url is required.",
                                        pattern: {
                                            value:
                                                /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.?be)\/.+$/,
                                            message:
                                                "Invalid YouTube URL. Please enter a valid YouTube URL.",
                                        },
                                    })}
                                    onBlur={handleYouTubeUrlBlur}
                                    placeholder="YouTube Url"
                                    type="text"
                                />
                            </Field>

                            <Field
                                invalid={!!errors.title}
                                errorText={errors.title?.message}
                                label="Title"
                            >
                                <Input
                                    {...register("title")}
                                    placeholder="Title"
                                    type="text"
                                />
                            </Field>

                            <Field
                                invalid={!!errors.description}
                                errorText={errors.description?.message}
                                label="Description"
                            >
                                <Input
                                    {...register("description")}
                                    placeholder="Description"
                                    type="text"
                                />
                            </Field>

                            <Field
                                invalid={!!errors.partition}
                                errorText={errors.partition?.message}
                                label="Partition"
                            >
                                <Input
                                    {...register("partition")}
                                    placeholder="Partition"
                                    type="text"
                                />
                            </Field>

                            <Field
                                invalid={!!errors.tags}
                                errorText={errors.tags?.message}
                                label="Tags"
                            >
                                <Input
                                    {...register("tags")}
                                    placeholder="Tags, 多个用逗号分割"
                                    type="text"
                                />
                            </Field>

                            <Field
                                invalid={!!errors.schedule}
                                errorText={errors.schedule?.message}
                                label="Schedule"
                            >
                                <Input
                                    {...register("schedule")}
                                    placeholder="Schedule"
                                    type="datetime-local"
                                />
                            </Field>

                            <Field
                                invalid={!!errors.collection}
                                errorText={errors.collection?.message}
                                label="Collection"
                            >
                                <Input
                                    {...register("collection")}
                                    placeholder="Collection"
                                    type="text"
                                />
                            </Field>

                            <Field label="Cover">
                                <Checkbox {...register("cover")}>
                                    Cover
                                </Checkbox>
                            </Field>

                            <Field label="Subtitle">
                                <Checkbox {...register("subtitle")}>
                                    Subtitle
                                </Checkbox>
                            </Field>
                        </VStack>
                    </DialogBody>

                    <DialogFooter gap={2}>
                        <DialogActionTrigger asChild>
                            <Button
                                variant="subtle"
                                colorPalette="gray"
                                disabled={isSubmitting}
                            >
                                Cancel
                            </Button>
                        </DialogActionTrigger>
                        <Button
                            variant="solid"
                            type="submit"
                            disabled={!isValid}
                            loading={isSubmitting}
                        >
                            Save
                        </Button>
                    </DialogFooter>
                </form>
                <DialogCloseTrigger/>
            </DialogContent>
        </DialogRoot>
    )
}

export default AddItem