import mongoose from "mongoose"

const commentSchema = new mongoose.Schema({
    post: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Post",
        required: true,
        index: true
    },
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    body: {
        type: String,
        required: true,
        trim: true,
        maxlength: 10000
    },
    parentComment: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Comment",
        default: null
    },
    isSpoiler: {
        type: Boolean,
        default: false
    }
}, { timestamps: true })

commentSchema.index({ post: 1, parentComment: 1, createdAt: 1 })

const Comment = mongoose.model("Comment", commentSchema)

export default Comment
