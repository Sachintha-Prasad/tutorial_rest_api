import mongoose from "mongoose"

const postSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, "Title is required"],
            trim: true,
            minlength: 3
        },
        content: {
            type: String,
            required: [true, "Content is required"]
        },
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        deleted: {
            type: Boolean,
            default: false
        }
    },
    { timestamps: true }
)

const Post = mongoose.model("Post", postSchema)
export default Post
