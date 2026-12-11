import mongoose from "mongoose"

const postSchema = new mongoose.Schema({
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    title: {
        type: String,
        required: true,
        trim: true,
        maxlength: 200
    },
    body: {
        type: String,
        required: true,
        trim: true,
        maxlength: 20000
    },
    type: {
        type: String,
        required: true,
        enum: ["discussion", "review"]
    },
    book: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Book",
        default: null
    },
    community: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Community",
        default: null
    },
    isSpoiler: {
        type: Boolean,
        default: false
    }
}, { timestamps: true })

postSchema.index({ book: 1, createdAt: -1 })
postSchema.index({ community: 1, createdAt: -1 })

const Post = mongoose.model("Post", postSchema)

export default Post
