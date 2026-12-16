import mongoose from "mongoose"

export type UserRole = "user" | "admin"

export interface UserFields {
    displayName: string
    email: string
    passwordHash?: string
    role?: UserRole
    avatarUrl?: string
    googleId?: string
    refreshTokenHash?: string
}

const userSchema = new mongoose.Schema<UserFields>({
    displayName: {
        type: String,
        required: true,
        trim: true,
        maxlength: 50
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    passwordHash: {
        type: String,
        select: false
    },
    role: {
        type: String,
        enum: ["user", "admin"],
        default: "user",
        required: true
    },
    avatarUrl: {
        type: String,
        trim: true
    },
    googleId: {
        type: String,
        unique: true,
        sparse: true
    },
    refreshTokenHash: {
        type: String,
        select: false
    }
}, { timestamps: true })

const User = mongoose.model<UserFields>("User", userSchema)

export default User
