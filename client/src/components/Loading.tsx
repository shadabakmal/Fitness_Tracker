import { Loader2Icon } from "lucide-react"


const Loading = () => {
  return (
    <div className="flex h-screen item-center justify-center bg-gray-50 dark:bg-gray-900">
        <Loader2Icon className="animate-spin text-gray-500 size-8" />
    </div>
  )
}

export default Loading