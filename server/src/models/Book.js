import mongoose from "mongoose"

const bookSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true,
        maxlength: 50
    },
    authors: [{
        type: String,
        required: true,
        trim: true
    }],
    description: {
        type: String,
        trim: true,
        maxlength: 500  
      },
    coverUrl: {
        type: String,
        trim: true
    },
    isbn: {
        type: String,
        trim: true,
        sparse: true,
        unique: true
    },
    externalId: {
        type: String,
        trim: true
    }
}, { timestamps: true })

bookSchema.index({ title: "text", authors: "text" })

const Book = mongoose.model("Book", bookSchema)

export default Book
