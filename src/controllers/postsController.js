import Post from "../models/Post.js"

export const createPost = async (req, res) => {
    const { title, content } = req.body
    const post = new Post({ title, content, user: req.user._id })
    await post.save()
    res.status(201).json(post)
}

export const updatePost = async (req, res) => {
    const { id } = req.params
    const post = await Post.findById(id)
    if (!post) return res.status(404).json({ message: "Post not found" })
    if (post.user.toString() !== req.user._id.toString())
        return res.status(403).json({ message: "Not your post" })

    post.title = req.body.title ?? post.title
    post.content = req.body.content ?? post.content
    await post.save()
    res.json(post)
}

export const deletePost = async (req, res) => {
    const { id } = req.params
    const post = await Post.findById(id)
    if (!post) return res.status(404).json({ message: "Post not found" })

    // owner or admin
    if (
        post.user.toString() !== req.user._id.toString() &&
        req.user.role !== "admin"
    )
        return res.status(403).json({ message: "Not allowed" })

    // soft delete example:
    post.deleted = true
    await post.save()
    res.status(204).send()
}

export const listPosts = async (req, res) => {
    const { page = 1, limit = 5, sort = "createdAt", keyword } = req.query
    const filter = { deleted: false }
    if (keyword) filter.title = new RegExp(keyword, "i")

    const parsedLimit = Math.min(100, Number(limit) || 5)
    const parsedPage = Math.max(1, Number(page) || 1)

    const [posts, total] = await Promise.all([
        Post.find(filter)
            .sort({ [sort]: -1 })
            .limit(parsedLimit)
            .skip((parsedPage - 1) * parsedLimit)
            .populate("user", "username email"),
        Post.countDocuments(filter)
    ])

    res.json({
        meta: {
            total,
            page: parsedPage,
            limit: parsedLimit,
            pages: Math.ceil(total / parsedLimit)
        },
        data: posts
    })
}
