import mongoose from "mongoose";

const postSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, "Post title is required"],
            trim: true,
            maxlength: 200
        },
        content: {
            type: String,
            required: [true, "Post content is required"]
        },
        author: {
            type: String,
            default: "Admin",
            trim: true
        },
        category: {
            type: String,
            default: "General",
            trim: true
        },
        tags: {
            type: [String],
            default: []
        },
        coverImage: {
            type: String,
            default: ""
        },
        published: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

// Create Post model
const Post = mongoose.model("Post", postSchema);

export default Post;