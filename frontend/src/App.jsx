import { useState } from "react";
import axios from "axios";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api"
});

function App() {
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingPost, setEditingPost] = useState(null);

  const [form, setForm] = useState({
    title: "",
    content: "",
    author: "Rudra",
    category: "Technology",
    coverImage: "",
    tags: "",
    published: true
  });

  const { data: posts = [], isLoading, isError } = useQuery({
    queryKey: ["posts"],
    queryFn: async () => {
      const response = await API.get("/posts");
      return response.data;
    }
  });

  const createMutation = useMutation({
    mutationFn: (data) => API.post("/posts", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      closeForm();
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => API.put(`/posts/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      closeForm();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => API.delete(`/posts/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
    }
  });

  const closeForm = () => {
    setShowForm(false);
    setEditingPost(null);
    setForm({
      title: "",
      content: "",
      author: "Rudra",
      category: "Technology",
      coverImage: "",
      tags: "",
      published: true
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const data = {
      ...form,
      tags: form.tags.split(",").map(tag => tag.trim()).filter(Boolean)
    };

    if (editingPost) {
      updateMutation.mutate({
        id: editingPost._id,
        data
      });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (post) => {
    setEditingPost(post);

    setForm({
      ...post,
      tags: (post.tags || []).join(", ")
    });

    setShowForm(true);
  };

  const filteredPosts = posts.filter(post => {
    const matchesSearch =
      post.title.toLowerCase().includes(search.toLowerCase()) ||
      post.content.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || post.category === category;

    return matchesSearch && matchesCategory;
  });

  const categories = [
    "All",
    ...new Set(posts.map(post => post.category))
  ];

  return (
    <div className="min-h-screen">

      <nav className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">

          <h1 className="text-2xl font-black text-indigo-600">
            BlogSpace<span className="text-slate-900">.</span>
          </h1>

          <button
            onClick={() => setShowForm(true)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-3 rounded-xl font-semibold"
          >
            + Create Post
          </button>

        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-12">

        <section className="mb-12">
          <p className="text-indigo-600 font-bold mb-3">
            IDEAS • STORIES • KNOWLEDGE
          </p>

          <h2 className="text-4xl md:text-6xl font-black mb-5">
            Explore the world
            <br />
            <span className="text-indigo-600">
              through stories.
            </span>
          </h2>

          <p className="text-slate-500 text-lg max-w-xl">
            Discover interesting ideas, technology,
            programming and stories from our community.
          </p>
        </section>

        <section className="flex flex-col md:flex-row gap-4 mb-10">

          <input
            type="text"
            placeholder="Search articles..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="flex-1 p-4 bg-white border border-slate-200 rounded-xl outline-none focus:border-indigo-500"
          />

          <select
            value={category}
            onChange={e => setCategory(e.target.value)}
            className="p-4 bg-white border border-slate-200 rounded-xl"
          >
            {categories.map(item => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

        </section>

        <section className="mb-6 flex justify-between items-center">
          <h3 className="text-2xl font-bold">
            Latest Articles
          </h3>

          <span className="text-slate-500">
            {filteredPosts.length} Articles
          </span>
        </section>

        {isLoading && (
          <p className="text-center py-20">
            Loading articles...
          </p>
        )}

        {isError && (
          <p className="text-center text-red-500 py-20">
            Failed to load articles. Check your backend.
          </p>
        )}

        {!isLoading && !isError && filteredPosts.length === 0 && (
          <div className="bg-white rounded-2xl p-16 text-center border border-slate-200">
            <h3 className="text-2xl font-bold mb-3">
              No articles found
            </h3>
            <p className="text-slate-500">
              Create your first blog post or change your search.
            </p>
          </div>
        )}

        <section className="grid sm:grid-cols-2 lg:grid-cols-3 gap-7">

          {filteredPosts.map(post => (

            <article
              key={post._id}
              className="bg-white rounded-2xl overflow-hidden border border-slate-200 hover:shadow-xl transition-shadow"
            >

              <div className="h-52 bg-indigo-100 overflow-hidden">

                {post.coverImage ? (
                  <img
                    src={post.coverImage}
                    alt={post.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="h-full flex items-center justify-center text-indigo-600 text-5xl font-black">
                    BLOG
                  </div>
                )}

              </div>

              <div className="p-6">

                <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                  {post.category}
                </span>

                <h3 className="text-xl font-bold mt-3 mb-3">
                  {post.title}
                </h3>

                <p className="text-slate-500 text-sm leading-6 line-clamp-3">
                  {post.content}
                </p>

                <div className="flex justify-between items-center mt-6 pt-5 border-t border-slate-100">

                  <div>
                    <p className="font-semibold text-sm">
                      {post.author}
                    </p>

                    <p className="text-xs text-slate-400">
                      {new Date(post.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex gap-2">

                    <button
                      onClick={() => handleEdit(post)}
                      className="text-indigo-600 text-sm font-semibold"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => {
                        if (window.confirm("Delete this post?")) {
                          deleteMutation.mutate(post._id);
                        }
                      }}
                      className="text-red-500 text-sm font-semibold"
                    >
                      Delete
                    </button>

                  </div>

                </div>

              </div>

            </article>

          ))}

        </section>

      </main>

      {showForm && (

        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">

          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-2xl p-7 w-full max-w-xl max-h-[90vh] overflow-y-auto"
          >

            <h2 className="text-2xl font-bold mb-6">
              {editingPost ? "Edit Article" : "Create New Article"}
            </h2>

            <div className="space-y-4">

              <input
                required
                placeholder="Article title"
                value={form.title}
                onChange={e => setForm({ ...form, title: e.target.value })}
                className="w-full p-3 border rounded-xl"
              />

              <textarea
                required
                placeholder="Write your article..."
                rows="6"
                value={form.content}
                onChange={e => setForm({ ...form, content: e.target.value })}
                className="w-full p-3 border rounded-xl"
              />

              <input
                placeholder="Author"
                value={form.author}
                onChange={e => setForm({ ...form, author: e.target.value })}
                className="w-full p-3 border rounded-xl"
              />

              <select
                value={form.category}
                onChange={e => setForm({ ...form, category: e.target.value })}
                className="w-full p-3 border rounded-xl"
              >
                <option>Technology</option>
                <option>Programming</option>
                <option>Education</option>
                <option>Lifestyle</option>
                <option>General</option>
              </select>

              <input
                placeholder="Cover image URL (optional)"
                value={form.coverImage}
                onChange={e => setForm({ ...form, coverImage: e.target.value })}
                className="w-full p-3 border rounded-xl"
              />

              <input
                placeholder="Tags (comma separated)"
                value={form.tags}
                onChange={e => setForm({ ...form, tags: e.target.value })}
                className="w-full p-3 border rounded-xl"
              />

              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.published}
                  onChange={e => setForm({ ...form, published: e.target.checked })}
                />
                Publish article
              </label>

            </div>

            <div className="flex gap-3 mt-7">

              <button
                type="button"
                onClick={closeForm}
                className="flex-1 border p-3 rounded-xl"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={createMutation.isPending || updateMutation.isPending}
                className="flex-1 bg-indigo-600 text-white p-3 rounded-xl disabled:opacity-50"
              >
                {createMutation.isPending || updateMutation.isPending
                  ? "Saving..."
                  : editingPost ? "Update Post" : "Publish Post"}
              </button>

            </div>

            {(createMutation.isError || updateMutation.isError) && (
              <p className="text-red-500 mt-3">
                Failed to save article. Please try again.
              </p>
            )}

          </form>

        </div>

      )}

      <footer className="border-t border-slate-200 mt-20 py-8 text-center text-slate-500">
        © 2026 BlogSpace. Built with MERN Stack.
      </footer>

    </div>
  );
}

export default App;