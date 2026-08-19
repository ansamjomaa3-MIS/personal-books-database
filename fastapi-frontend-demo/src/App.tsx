import {
  useEffect,
  useState,
  useMemo,
  useRef,
  type ChangeEvent,
  type KeyboardEvent,
} from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { toast, Toaster } from "sonner";
import { useTheme } from "@/components/theme-provider";


import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";


import {
  BookOpen,
  Plus,
  Search,
  Pencil,
  Trash2,
  Sun,
  Moon,
  Library,
  Users,
  Tags,
  Sparkles,
  CheckCircle2,
  Loader2,
  ImagePlus,
  Upload,
  X,
  Send,
  Eraser,
  Bot,
  User,
} from "lucide-react";


// ─── Types ───────────────────────────────────────────────
interface Book {
  id: number;
  title: string;
  author: string;
  category: string;
}


interface AIResult {
  title: string;
  author: string;
  category: string;
}


interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}


// ─── Constants ───────────────────────────────────────────
const WELCOME_MESSAGE: ChatMessage = {
  role: "assistant",
  content:
    "Hi! I'm your AI Book Assistant 📚✨\nAsk me about any book, and I can give you a summary, opinion, author information, themes, or tell you whether I recommend it.",
};


const QUICK_QUESTIONS: string[] = [
  "Tell me about a book",
  "Give me a summary",
  "Would you recommend it?",
  "Who is the author?",
];


// ─── Animation Variants ──────────────────────────────────
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, when: "beforeChildren" },
  },
};


const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] },
  },
};


const rowVariants = {
  hidden: { opacity: 0, x: -16 },
  visible: { opacity: 1, x: 0 },
};


const chatMessageVariants = {
  hidden: { opacity: 0, y: 8, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.25, ease: "easeOut" },
  },
};


// ─── App ─────────────────────────────────────────────────
export function App() {
  const { theme, setTheme } = useTheme();


  // Data
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState<boolean>(true);


  // Form
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [category, setCategory] = useState("");


  // Dialogs
  const [editId, setEditId] = useState<number | null>(null);
  const [open, setOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);


  // Search
  const [searchQuery, setSearchQuery] = useState("");


  // AI Analyzer
  const [aiText, setAiText] = useState("");
  const [aiLoading, setAiLoading] = useState<boolean>(false);
  const [aiResult, setAiResult] = useState<AIResult | null>(null);


  // AI Image Analyzer
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageLoading, setImageLoading] = useState<boolean>(false);
  const [imageResult, setImageResult] = useState<AIResult | null>(null);


  // ─── AI Book Assistant (Chat) ───────────────────────────
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    WELCOME_MESSAGE,
  ]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState<boolean>(false);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);


  // ─── Derived ─────────────────────────────────────────
  const filteredBooks = useMemo(() => {
    if (!searchQuery.trim()) return books;
    const q = searchQuery.toLowerCase();
    return books.filter(
      (book) =>
        book.title.toLowerCase().includes(q) ||
        book.author.toLowerCase().includes(q) ||
        book.category.toLowerCase().includes(q)
    );
  }, [books, searchQuery]);


  const uniqueAuthors = useMemo(
    () => new Set(books.map((b) => b.author)).size,
    [books]
  );


  const uniqueCategories = useMemo(
    () => new Set(books.map((b) => b.category)).size,
    [books]
  );


  // ─── API Calls ───────────────────────────────────────
  const getBooks = () => {
    setLoading(true);
    axios
      .get("http://localhost:8000/books/")
      .then((response) => {
        setBooks(response.data);
      })
      .catch((error) => {
        console.log(error);
      })
      .finally(() => {
        setLoading(false);
      });
  };


  useEffect(() => {
    getBooks();
  }, []);


  // ─── Cleanup Object URL on unmount / preview change ──
  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);


  // ─── Auto-scroll chat to bottom on new messages ──────
  useEffect(() => {
    const el = chatScrollRef.current;
    if (el) {
      el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    }
  }, [chatMessages, chatLoading]);


  const addBook = () => {
    axios
      .post("http://localhost:8000/books/", {
        title,
        author,
        category,
      })
      .then(() => {
        setTitle("");
        setAuthor("");
        setCategory("");
        setAiText("");
        setAiResult(null);
        setOpen(false);
        getBooks();
        toast.success("Book Added Successfully");
      })
      .catch((error) => {
        console.log(error);
        toast.error("Failed to add book");
      });
  };


  const manualAddBook = () => {
    if (!title.trim() || !author.trim() || !category.trim()) {
      toast.error("Please fill in all fields");
      return;
    }
    axios
      .post("http://localhost:8000/books/", {
        title,
        author,
        category,
      })
      .then(() => {
        setTitle("");
        setAuthor("");
        setCategory("");
        setAiText("");
        setAiResult(null);
        getBooks();
        toast.success("Book Added Successfully");
      })
      .catch((error) => {
        console.log(error);
        toast.error("Failed to add book");
      });
  };


  const deleteBook = (id: number) => {
    axios
      .delete(`http://localhost:8000/books/${id}`)
      .then(() => {
        getBooks();
        toast.success("Book Deleted Successfully");
      })
      .catch((error) => {
        console.log(error);
        toast.error("Failed to delete book");
      });
  };


  const editBook = (book: Book) => {
    setTitle(book.title);
    setAuthor(book.author);
    setCategory(book.category);
    setEditId(book.id);
    setOpen(true);
  };


  const updateBook = () => {
    axios
      .patch(`http://localhost:8000/books/${editId}`, {
        title,
        author,
        category,
      })
      .then(() => {
        setTitle("");
        setAuthor("");
        setCategory("");
        setEditId(null);
        setOpen(false);
        getBooks();
        toast.success("Book Updated Successfully");
      })
      .catch((error) => {
        console.log(error);
        toast.error("Failed to update book");
      });
  };


  // ─── AI Analyzer ─────────────────────────────────────
  const analyzeWithAI = () => {
    if (!aiText.trim()) {
      toast.error("Please enter some text first.");
      return;
    }
    setAiLoading(true);
    setAiResult(null);
    axios
      .post("http://localhost:8000/ai/analyze-book", {
        text: aiText,
      })
      .then((response) => {
        setAiResult({
          title: response.data.title,
          author: response.data.author,
          category: response.data.category,
        });
        toast.success("Book information extracted successfully");
      })
      .catch((error) => {
        console.log(error);
        toast.error("Failed to analyze the text. Please try again.");
      })
      .finally(() => {
        setAiLoading(false);
      });
  };


  const useAIResult = () => {
    if (aiResult) {
      setTitle(aiResult.title);
      setAuthor(aiResult.author);
      setCategory(aiResult.category);
      toast.success("Information applied to the form");
    }
  };


  // ─── AI Image Analyzer ───────────────────────────────
  const handleImageSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;


    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file.");
      return;
    }


    setSelectedImage(file);
    setImagePreview(URL.createObjectURL(file));
    setImageResult(null);
    // Reset input value so selecting the same file again triggers onChange
    e.target.value = "";
  };


  const handleImageRemove = () => {
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }
    setSelectedImage(null);
    setImagePreview(null);
    setImageResult(null);
  };


  const analyzeImageWithAI = async () => {
    if (!selectedImage) {
      toast.error("Please select an image first.");
      return;
    }


    setImageLoading(true);
    setImageResult(null);


    const formData = new FormData();
    formData.append("file", selectedImage);


    try {
      const response = await axios.post(
        "http://localhost:8000/ai/analyze-book-image",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );


      setImageResult({
        title: response.data.title,
        author: response.data.author,
        category: response.data.category,
      });
      toast.success("Book information extracted successfully");
    } catch (error) {
      console.log(error);
      toast.error("Failed to analyze the image. Please try again.");
    } finally {
      setImageLoading(false);
    }
  };


  const useImageResult = () => {
    if (imageResult) {
      setTitle(imageResult.title);
      setAuthor(imageResult.author);
      setCategory(imageResult.category);
      toast.success("Information applied to the form");
    }
  };


  // ─── AI Book Assistant (Chat) ────────────────────────
  const sendChatMessage = (rawMessage?: string) => {
    const message = (rawMessage ?? chatInput).trim();
    if (!message || chatLoading) return;


    // Push user message immediately
    const userMsg: ChatMessage = { role: "user", content: message };
    setChatMessages((prev) => [...prev, userMsg]);
    setChatInput("");
    setChatLoading(true);


    axios
      .post("http://localhost:8000/ai/book-chat", { message })
      .then((response) => {
        const aiContent: string =
          response.data?.response ??
          response.data?.message ??
          "Sorry, I couldn't generate a response.";
        const aiMsg: ChatMessage = { role: "assistant", content: aiContent };
        setChatMessages((prev) => [...prev, aiMsg]);
      })
      .catch((error) => {
        console.log(error);
        toast.error("Failed to get a response from the AI. Please try again.");
      })
      .finally(() => {
        setChatLoading(false);
      });
  };


  const handleChatKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    // Enter = send, Shift+Enter = newline
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendChatMessage();
    }
  };


  const clearChat = () => {
    setChatMessages([WELCOME_MESSAGE]);
    setChatInput("");
    setChatLoading(false);
    toast.success("Chat cleared");
  };


  // ─── Helpers ─────────────────────────────────────────
  const openAddDialog = () => {
    setEditId(null);
    setTitle("");
    setAuthor("");
    setCategory("");
    setOpen(true);
  };


  const openDeleteDialog = (id: number) => {
    setDeleteId(id);
    setDeleteOpen(true);
  };


  const confirmDelete = () => {
    if (deleteId !== null) {
      deleteBook(deleteId);
      setDeleteId(null);
    }
    setDeleteOpen(false);
  };


  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };


  // ─── Badge Color Helper ──────────────────────────────
  const categoryColor = (cat: string): string => {
    const colors: Record<string, string> = {
      Fiction: "bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/25",
      "Non-Fiction": "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/25",
      Science: "bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/25",
      Technology: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/25",
      History: "bg-orange-500/15 text-orange-700 dark:text-orange-300 border-orange-500/25",
      Philosophy: "bg-fuchsia-500/15 text-fuchsia-700 dark:text-fuchsia-300 border-fuchsia-500/25",
      Romance: "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/25",
      Fantasy: "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/25",
      Biography: "bg-teal-500/15 text-teal-700 dark:text-teal-300 border-teal-500/25",
      Poetry: "bg-pink-500/15 text-pink-700 dark:text-pink-300 border-pink-500/25",
    };
    return (
      colors[cat] ??
      "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/25"
    );
  };


  // ─── Render ──────────────────────────────────────────
  return (
    <div className="relative min-h-svh overflow-hidden bg-[#f7f5f0] text-foreground transition-colors duration-500 dark:bg-[#0c1210]">
      {/* ─── Decorative Background Orbs ──────────── */}
      <div className="pointer-events-none absolute -top-40 -right-40 h-[500px] w-[500px] rounded-full bg-emerald-400/10 blur-[120px] dark:bg-emerald-600/8" />
      <div className="pointer-events-none absolute -bottom-60 -left-40 h-[600px] w-[600px] rounded-full bg-teal-300/8 blur-[140px] dark:bg-teal-700/6" />
      <div className="pointer-events-none absolute top-1/2 left-1/2 h-[400px] w-[400px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-200/6 blur-[100px] dark:bg-amber-800/5" />


      <Toaster richColors position="top-right" />


      <motion.div
        className="relative mx-auto max-w-6xl space-y-8 p-4 sm:p-6 lg:p-8"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* ─── Header ─────────────────────────────── */}
        <motion.header
          variants={itemVariants}
          className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="space-y-1.5">
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg shadow-emerald-500/25 dark:shadow-emerald-500/15">
                <BookOpen className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="bg-gradient-to-r from-emerald-700 via-teal-700 to-emerald-600 bg-clip-text text-2xl font-extrabold tracking-tight text-transparent dark:from-emerald-300 dark:via-teal-300 dark:to-emerald-400 sm:text-3xl">
                  Books Dashboard
                </h1>
              </div>
            </div>
            <p className="pl-[58px] text-sm font-medium text-emerald-700/60 dark:text-emerald-400/50">
              Manage your library collection with ease
            </p>
          </div>


          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="icon"
              onClick={toggleTheme}
              className="rounded-xl border-emerald-200 bg-white/80 shadow-sm backdrop-blur-sm transition-all hover:bg-emerald-50 hover:shadow-md dark:border-emerald-800/40 dark:bg-emerald-950/30 dark:hover:bg-emerald-900/40"
            >
              <Sun className="h-4 w-4 rotate-0 scale-100 text-amber-500 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon className="absolute h-4 w-4 rotate-90 scale-0 text-emerald-400 transition-all dark:rotate-0 dark:scale-100" />
              <span className="sr-only">Toggle theme</span>
            </Button>
            <Button
              onClick={openAddDialog}
              className="gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-5 shadow-lg shadow-emerald-500/25 transition-all hover:from-emerald-500 hover:to-teal-500 hover:shadow-xl hover:shadow-emerald-500/30 dark:from-emerald-500 dark:to-teal-500 dark:shadow-emerald-500/15 dark:hover:from-emerald-400 dark:hover:to-teal-400"
            >
              <Plus className="h-4 w-4" />
              Add Book
            </Button>
          </div>
        </motion.header>


        {/* ─── Stats Cards ────────────────────────── */}
        <motion.div
          variants={itemVariants}
          className="grid gap-5 sm:grid-cols-3"
        >
          {/* Total Books Card */}
          <Card className="group overflow-hidden border-0 bg-white/70 shadow-sm backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-emerald-500/8 dark:bg-emerald-950/20 dark:hover:shadow-emerald-500/5">
            <div className="h-1 w-full bg-gradient-to-r from-emerald-500 to-teal-500" />
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1.5">
                  <p className="text-sm font-semibold text-emerald-700/70 dark:text-emerald-400/60">
                    Total Books
                  </p>
                  <p className="text-4xl font-extrabold tabular-nums tracking-tight text-emerald-800 dark:text-emerald-200">
                    {books.length}
                  </p>
                </div>
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500/15 to-teal-500/10 transition-transform duration-300 group-hover:scale-110 dark:from-emerald-500/20 dark:to-teal-500/15">
                  <Library className="h-7 w-7 text-emerald-600 dark:text-emerald-400" />
                </div>
              </div>
            </CardContent>
          </Card>


          {/* Authors Card */}
          <Card className="group overflow-hidden border-0 bg-white/70 shadow-sm backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-teal-500/8 dark:bg-emerald-950/20 dark:hover:shadow-teal-500/5">
            <div className="h-1 w-full bg-gradient-to-r from-teal-500 to-cyan-500" />
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1.5">
                  <p className="text-sm font-semibold text-teal-700/70 dark:text-teal-400/60">
                    Authors
                  </p>
                  <p className="text-4xl font-extrabold tabular-nums tracking-tight text-teal-800 dark:text-teal-200">
                    {uniqueAuthors}
                  </p>
                </div>
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-500/15 to-cyan-500/10 transition-transform duration-300 group-hover:scale-110 dark:from-teal-500/20 dark:to-cyan-500/15">
                  <Users className="h-7 w-7 text-teal-600 dark:text-teal-400" />
                </div>
              </div>
            </CardContent>
          </Card>


          {/* Categories Card */}
          <Card className="group overflow-hidden border-0 bg-white/70 shadow-sm backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-amber-500/8 dark:bg-emerald-950/20 dark:hover:shadow-amber-500/5">
            <div className="h-1 w-full bg-gradient-to-r from-amber-400 to-orange-400" />
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1.5">
                  <p className="text-sm font-semibold text-amber-700/70 dark:text-amber-400/60">
                    Categories
                  </p>
                  <p className="text-4xl font-extrabold tabular-nums tracking-tight text-amber-800 dark:text-amber-200">
                    {uniqueCategories}
                  </p>
                </div>
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500/15 to-orange-500/10 transition-transform duration-300 group-hover:scale-110 dark:from-amber-500/20 dark:to-orange-500/15">
                  <Tags className="h-7 w-7 text-amber-600 dark:text-amber-400" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>


        {/* ─── Add Book Section (Manual + AI Text + AI Image) ─── */}
        <motion.div
          variants={itemVariants}
          className="grid gap-5 lg:grid-cols-3"
        >
          {/* Manual Add Card */}
          <Card className="group overflow-hidden border-0 bg-white/70 shadow-sm backdrop-blur-md transition-all duration-300 hover:shadow-lg hover:shadow-emerald-500/8 dark:bg-emerald-950/20 dark:hover:shadow-emerald-500/5">
            <div className="h-1 w-full bg-gradient-to-r from-emerald-500 to-teal-500" />
            <CardHeader className="pb-3 pt-5">
              <CardTitle className="flex items-center gap-2.5 text-emerald-800 dark:text-emerald-200">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500/15 to-teal-500/10 dark:from-emerald-500/20 dark:to-teal-500/15">
                  <Plus className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                </div>
                Add Book Manually
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pb-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-emerald-800/80 dark:text-emerald-300/70">
                  Title
                </label>
                <Input
                  placeholder="Enter book title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="rounded-xl border-emerald-200/60 bg-emerald-50/30 placeholder:text-emerald-700/25 focus-visible:border-emerald-400 focus-visible:ring-emerald-500/20 dark:border-emerald-800/30 dark:bg-emerald-950/20 dark:placeholder:text-emerald-400/25 dark:focus-visible:border-emerald-600 dark:focus-visible:ring-emerald-500/15"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-emerald-800/80 dark:text-emerald-300/70">
                  Author
                </label>
                <Input
                  placeholder="Enter author name"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  className="rounded-xl border-emerald-200/60 bg-emerald-50/30 placeholder:text-emerald-700/25 focus-visible:border-emerald-400 focus-visible:ring-emerald-500/20 dark:border-emerald-800/30 dark:bg-emerald-950/20 dark:placeholder:text-emerald-400/25 dark:focus-visible:border-emerald-600 dark:focus-visible:ring-emerald-500/15"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-emerald-800/80 dark:text-emerald-300/70">
                  Category
                </label>
                <Input
                  placeholder="Enter category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="rounded-xl border-emerald-200/60 bg-emerald-50/30 placeholder:text-emerald-700/25 focus-visible:border-emerald-400 focus-visible:ring-emerald-500/20 dark:border-emerald-800/30 dark:bg-emerald-950/20 dark:placeholder:text-emerald-400/25 dark:focus-visible:border-emerald-600 dark:focus-visible:ring-emerald-500/15"
                />
              </div>
              <Button
                onClick={manualAddBook}
                disabled={!title.trim() || !author.trim() || !category.trim()}
                className="w-full gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 shadow-md shadow-emerald-500/20 transition-all hover:from-emerald-500 hover:to-teal-500 hover:shadow-lg hover:shadow-emerald-500/25 disabled:opacity-50 disabled:shadow-none dark:from-emerald-500 dark:to-teal-500 dark:shadow-emerald-500/10 dark:hover:from-emerald-400 dark:hover:to-teal-400"
              >
                <Plus className="h-4 w-4" />
                Add Book
              </Button>
            </CardContent>
          </Card>


          {/* AI Text Analyzer Card */}
          <Card className="group overflow-hidden border-0 bg-white/70 shadow-sm backdrop-blur-md transition-all duration-300 hover:shadow-lg hover:shadow-violet-500/8 dark:bg-emerald-950/20 dark:hover:shadow-violet-500/5">
            <div className="h-1 w-full bg-gradient-to-r from-violet-500 to-purple-500" />
            <CardHeader className="pb-3 pt-5">
              <CardTitle className="flex items-center gap-2.5 text-violet-800 dark:text-violet-200">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500/15 to-purple-500/10 dark:from-violet-500/20 dark:to-purple-500/15">
                  <Sparkles className="h-4 w-4 text-violet-600 dark:text-violet-400" />
                </div>
                AI Book Analyzer
              </CardTitle>
              <p className="pl-[42px] text-sm text-violet-600/60 dark:text-violet-400/50">
                Paste a book description or text and let AI extract the book information.
              </p>
            </CardHeader>
            <CardContent className="space-y-4 pb-6">
              <Textarea
                placeholder="Paste the book description here..."
                value={aiText}
                onChange={(e) => setAiText(e.target.value)}
                rows={5}
                className="min-h-[120px] resize-none rounded-xl border-violet-200/60 bg-violet-50/20 placeholder:text-violet-700/25 focus-visible:border-violet-400 focus-visible:ring-violet-500/20 dark:border-violet-800/30 dark:bg-violet-950/15 dark:placeholder:text-violet-400/25 dark:focus-visible:border-violet-600 dark:focus-visible:ring-violet-500/15"
              />
              <Button
                onClick={analyzeWithAI}
                disabled={aiLoading || !aiText.trim()}
                className="w-full gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 shadow-md shadow-violet-500/20 transition-all hover:from-violet-500 hover:to-purple-500 hover:shadow-lg hover:shadow-violet-500/25 disabled:opacity-50 disabled:shadow-none dark:from-violet-500 dark:to-purple-500 dark:shadow-violet-500/10 dark:hover:from-violet-400 dark:hover:to-purple-400"
              >
                {aiLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Analyze with AI
                  </>
                )}
              </Button>


              {/* ─── AI Result Preview ──────────────── */}
              <AnimatePresence>
                {aiResult && (
                  <motion.div
                    initial={{ opacity: 0, y: 12, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.97 }}
                    transition={{ duration: 0.35, ease: "easeOut" }}
                    className="overflow-hidden rounded-xl border border-violet-200/40 bg-violet-50/30 dark:border-violet-800/25 dark:bg-violet-950/20"
                  >
                    <div className="flex items-center gap-2 border-b border-violet-200/30 px-4 py-2.5 dark:border-violet-800/20">
                      <CheckCircle2 className="h-4 w-4 text-violet-600 dark:text-violet-400" />
                      <span className="text-sm font-semibold text-violet-700 dark:text-violet-300">
                        AI Analysis Result
                      </span>
                    </div>
                    <div className="space-y-2.5 p-4">
                      <div className="flex items-start gap-3">
                        <span className="shrink-0 text-xs font-semibold uppercase tracking-wider text-violet-600/60 dark:text-violet-400/50">
                          Title
                        </span>
                        <span className="text-sm font-medium text-emerald-800 dark:text-emerald-200">
                          {aiResult.title}
                        </span>
                      </div>
                      <div className="flex items-start gap-3">
                        <span className="shrink-0 text-xs font-semibold uppercase tracking-wider text-violet-600/60 dark:text-violet-400/50">
                          Author
                        </span>
                        <span className="text-sm font-medium text-emerald-800 dark:text-emerald-200">
                          {aiResult.author}
                        </span>
                      </div>
                      <div className="flex items-start gap-3">
                        <span className="shrink-0 text-xs font-semibold uppercase tracking-wider text-violet-600/60 dark:text-violet-400/50">
                          Category
                        </span>
                        <Badge
                          variant="outline"
                          className={`rounded-lg px-3 py-0.5 text-xs font-semibold backdrop-blur-sm ${categoryColor(aiResult.category)}`}
                        >
                          {aiResult.category}
                        </Badge>
                      </div>
                    </div>
                    <div className="border-t border-violet-200/30 px-4 py-3 dark:border-violet-800/20">
                      <Button
                        onClick={useAIResult}
                        size="sm"
                        className="w-full gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 shadow-sm shadow-emerald-500/15 transition-all hover:from-emerald-500 hover:to-teal-500 hover:shadow-md hover:shadow-emerald-500/20 dark:from-emerald-500 dark:to-teal-500 dark:hover:from-emerald-400 dark:hover:to-teal-400"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Use This Information
                      </Button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </CardContent>
          </Card>


          {/* AI Image Analyzer Card */}
          <Card className="group overflow-hidden border-0 bg-white/70 shadow-sm backdrop-blur-md transition-all duration-300 hover:shadow-lg hover:shadow-amber-500/8 dark:bg-emerald-950/20 dark:hover:shadow-amber-500/5">
            <div className="h-1 w-full bg-gradient-to-r from-amber-500 to-orange-500" />
            <CardHeader className="pb-3 pt-5">
              <CardTitle className="flex items-center gap-2.5 text-amber-800 dark:text-amber-200">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500/15 to-orange-500/10 dark:from-amber-500/20 dark:to-orange-500/15">
                  <ImagePlus className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                </div>
                AI Book Image Analyzer
              </CardTitle>
              <p className="pl-[42px] text-sm text-amber-600/60 dark:text-amber-400/50">
                Upload a book image and let AI extract the book information.
              </p>
            </CardHeader>
            <CardContent className="space-y-4 pb-6">
              {/* ─── Image Upload / Preview ─────────── */}
              {!imagePreview ? (
                <label
                  htmlFor="image-upload"
                  className="flex min-h-[180px] cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-amber-300/50 bg-amber-50/30 px-4 py-6 text-center transition-all hover:border-amber-400 hover:bg-amber-50/60 dark:border-amber-700/40 dark:bg-amber-950/15 dark:hover:border-amber-600 dark:hover:bg-amber-950/30"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500/15 to-orange-500/10 dark:from-amber-500/20 dark:to-orange-500/15">
                    <Upload className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-amber-800 dark:text-amber-200">
                      Click to upload a book image
                    </p>
                    <p className="text-xs text-amber-600/60 dark:text-amber-400/50">
                      PNG, JPG, WEBP — book cover or info image
                    </p>
                  </div>
                  <input
                    id="image-upload"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageSelect}
                  />
                </label>
              ) : (
                <div className="space-y-3">
                  <div className="relative overflow-hidden rounded-xl border border-amber-200/50 bg-amber-50/30 dark:border-amber-800/30 dark:bg-amber-950/15">
                    <img
                      src={imagePreview}
                      alt="Book preview"
                      className="h-48 w-full object-contain"
                    />
                    <button
                      type="button"
                      onClick={handleImageRemove}
                      className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-lg bg-black/40 text-white backdrop-blur-sm transition-all hover:bg-red-500/80"
                      aria-label="Remove image"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <Button
                    onClick={analyzeImageWithAI}
                    disabled={imageLoading}
                    className="w-full gap-2 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 shadow-md shadow-amber-500/20 transition-all hover:from-amber-500 hover:to-orange-500 hover:shadow-lg hover:shadow-amber-500/25 disabled:opacity-50 disabled:shadow-none dark:from-amber-500 dark:to-orange-500 dark:shadow-amber-500/10 dark:hover:from-amber-400 dark:hover:to-orange-400"
                  >
                    {imageLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Analyzing Image...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4" />
                        Analyze Image with AI
                      </>
                    )}
                  </Button>
                </div>
              )}


              {/* ─── AI Image Result Preview ────────── */}
              <AnimatePresence>
                {imageResult && (
                  <motion.div
                    initial={{ opacity: 0, y: 12, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.97 }}
                    transition={{ duration: 0.35, ease: "easeOut" }}
                    className="overflow-hidden rounded-xl border border-amber-200/40 bg-amber-50/30 dark:border-amber-800/25 dark:bg-amber-950/20"
                  >
                    <div className="flex items-center gap-2 border-b border-amber-200/30 px-4 py-2.5 dark:border-amber-800/20">
                      <CheckCircle2 className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                      <span className="text-sm font-semibold text-amber-700 dark:text-amber-300">
                        AI Image Analysis Result
                      </span>
                    </div>
                    <div className="space-y-2.5 p-4">
                      <div className="flex items-start gap-3">
                        <span className="shrink-0 text-xs font-semibold uppercase tracking-wider text-amber-600/60 dark:text-amber-400/50">
                          Title
                        </span>
                        <span className="text-sm font-medium text-emerald-800 dark:text-emerald-200">
                          {imageResult.title}
                        </span>
                      </div>
                      <div className="flex items-start gap-3">
                        <span className="shrink-0 text-xs font-semibold uppercase tracking-wider text-amber-600/60 dark:text-amber-400/50">
                          Author
                        </span>
                        <span className="text-sm font-medium text-emerald-800 dark:text-emerald-200">
                          {imageResult.author}
                        </span>
                      </div>
                      <div className="flex items-start gap-3">
                        <span className="shrink-0 text-xs font-semibold uppercase tracking-wider text-amber-600/60 dark:text-amber-400/50">
                          Category
                        </span>
                        <Badge
                          variant="outline"
                          className={`rounded-lg px-3 py-0.5 text-xs font-semibold backdrop-blur-sm ${categoryColor(imageResult.category)}`}
                        >
                          {imageResult.category}
                        </Badge>
                      </div>
                    </div>
                    <div className="border-t border-amber-200/30 px-4 py-3 dark:border-amber-800/20">
                      <Button
                        onClick={useImageResult}
                        size="sm"
                        className="w-full gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 shadow-sm shadow-emerald-500/15 transition-all hover:from-emerald-500 hover:to-teal-500 hover:shadow-md hover:shadow-emerald-500/20 dark:from-emerald-500 dark:to-teal-500 dark:hover:from-emerald-400 dark:hover:to-teal-400"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Use This Information
                      </Button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </CardContent>
          </Card>
        </motion.div>


        {/* ─── AI Book Assistant (Chat) ─────────────────── */}
        <motion.div variants={itemVariants}>
          <Card className="overflow-hidden border-0 bg-white/70 shadow-sm backdrop-blur-md transition-all duration-300 hover:shadow-lg hover:shadow-emerald-500/8 dark:bg-emerald-950/20 dark:hover:shadow-emerald-500/5">
            <div className="h-1 w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-500" />


            {/* ─── Chat Header ───────────────────────── */}
            <CardHeader className="flex flex-row items-start justify-between gap-3 pb-3 pt-5">
              <div className="space-y-1">
                <CardTitle className="flex items-center gap-2.5 text-emerald-800 dark:text-emerald-200">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500/15 to-teal-500/10 dark:from-emerald-500/20 dark:to-teal-500/15">
                    <Bot className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  AI Book Assistant
                </CardTitle>
                <p className="pl-[42px] text-sm text-emerald-600/60 dark:text-emerald-400/50">
                  Chat with AI about any book — summaries, opinions, recommendations, authors, and more.
                </p>
              </div>
              <Button
                onClick={clearChat}
                variant="outline"
                size="sm"
                className="shrink-0 gap-1.5 rounded-xl border-emerald-200/60 bg-white/60 text-emerald-700 shadow-sm backdrop-blur-sm transition-all hover:bg-emerald-50 hover:text-emerald-800 dark:border-emerald-800/30 dark:bg-emerald-950/30 dark:text-emerald-300 dark:hover:bg-emerald-900/40"
              >
                <Eraser className="h-3.5 w-3.5" />
                Clear Chat
              </Button>
            </CardHeader>


            <CardContent className="space-y-4 pb-6">
              {/* ─── Chat Messages Area ───────────────── */}
              <div
                ref={chatScrollRef}
                className="h-[360px] w-full overflow-y-auto rounded-2xl border border-emerald-200/40 bg-emerald-50/30 p-4 shadow-inner dark:border-emerald-800/25 dark:bg-emerald-950/15 sm:p-5"
                style={{
                  scrollbarWidth: "thin",
                }}
              >
                <div className="flex flex-col gap-3">
                  <AnimatePresence initial={false}>
                    {chatMessages.map((msg, index) => {
                      const isUser = msg.role === "user";
                      return (
                        <motion.div
                          key={`${index}-${msg.role}`}
                          variants={chatMessageVariants}
                          initial="hidden"
                          animate="visible"
                          className={`flex w-full items-end gap-2.5 ${
                            isUser ? "flex-row-reverse" : "flex-row"
                          }`}
                        >
                          {/* ─── Avatar ─────────────────────── */}
                          <div
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl shadow-sm ${
                              isUser
                                ? "bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-emerald-500/20"
                                : "bg-gradient-to-br from-emerald-500/15 to-teal-500/10 text-emerald-600 shadow-emerald-500/10 dark:text-emerald-400"
                            }`}
                          >
                            {isUser ? (
                              <User className="h-4 w-4" />
                            ) : (
                              <Bot className="h-4 w-4" />
                            )}
                          </div>


                          {/* ─── Bubble ─────────────────────── */}
                          <div
                            className={`max-w-[78%] whitespace-pre-wrap break-words rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm sm:max-w-[70%] ${
                              isUser
                                ? "rounded-br-md bg-gradient-to-br from-emerald-600 to-teal-600 font-medium text-white shadow-emerald-500/20"
                                : "rounded-bl-md border border-emerald-200/40 bg-white/80 text-emerald-900 shadow-emerald-500/5 backdrop-blur-sm dark:border-emerald-800/30 dark:bg-emerald-950/40 dark:text-emerald-100"
                            }`}
                          >
                            {msg.content}
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>


                  {/* ─── Loading Bubble ─────────────────── */}
                  <AnimatePresence>
                    {chatLoading && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -8, scale: 0.98 }}
                        transition={{ duration: 0.25, ease: "easeOut" }}
                        className="flex w-full items-end gap-2.5"
                      >
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500/15 to-teal-500/10 text-emerald-600 shadow-sm dark:text-emerald-400">
                          <Bot className="h-4 w-4" />
                        </div>
                        <div className="flex items-center gap-2 rounded-2xl rounded-bl-md border border-emerald-200/40 bg-white/80 px-4 py-3 text-sm font-medium text-emerald-700 shadow-sm backdrop-blur-sm dark:border-emerald-800/30 dark:bg-emerald-950/40 dark:text-emerald-300">
                          <Loader2 className="h-4 w-4 animate-spin text-emerald-500 dark:text-emerald-400" />
                          <span>AI is thinking...</span>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>


              {/* ─── Quick Questions ──────────────────── */}
              <div className="flex flex-wrap gap-2">
                {QUICK_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendChatMessage(q)}
                    disabled={chatLoading}
                    className="rounded-full border border-emerald-200/60 bg-white/60 px-3.5 py-1.5 text-xs font-semibold text-emerald-700 shadow-sm backdrop-blur-sm transition-all hover:bg-emerald-100/70 hover:text-emerald-800 hover:shadow disabled:cursor-not-allowed disabled:opacity-50 dark:border-emerald-800/30 dark:bg-emerald-950/30 dark:text-emerald-300 dark:hover:bg-emerald-900/40 dark:hover:text-emerald-200"
                  >
                    {q}
                  </button>
                ))}
              </div>


              {/* ─── Chat Input ───────────────────────── */}
              <div className="flex items-end gap-2.5">
                <Textarea
                  placeholder="Ask about any book... (Enter to send, Shift+Enter for newline)"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={handleChatKeyDown}
                  rows={1}
                  className="min-h-[52px] max-h-[160px] flex-1 resize-none rounded-2xl border-emerald-200/60 bg-emerald-50/30 px-4 py-3 text-sm leading-relaxed placeholder:text-emerald-700/30 focus-visible:border-emerald-400 focus-visible:ring-emerald-500/20 dark:border-emerald-800/30 dark:bg-emerald-950/20 dark:placeholder:text-emerald-400/30 dark:focus-visible:border-emerald-600 dark:focus-visible:ring-emerald-500/15"
                />
                <Button
                  onClick={() => sendChatMessage()}
                  disabled={chatLoading || !chatInput.trim()}
                  className="h-[52px] shrink-0 gap-2 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 px-5 shadow-md shadow-emerald-500/20 transition-all hover:from-emerald-500 hover:to-teal-500 hover:shadow-lg hover:shadow-emerald-500/25 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none dark:from-emerald-500 dark:to-teal-500 dark:shadow-emerald-500/10 dark:hover:from-emerald-400 dark:hover:to-teal-400"
                >
                  {chatLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  <span className="hidden sm:inline">
                    {chatLoading ? "Sending..." : "Send"}
                  </span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>


        {/* ─── Search ─────────────────────────────── */}
        <motion.div variants={itemVariants} className="relative">
          <div className="relative overflow-hidden rounded-2xl bg-white/70 shadow-sm backdrop-blur-md dark:bg-emerald-950/20">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-500/40 to-transparent" />
            <div className="relative flex items-center px-4">
              <Search className="h-4 w-4 text-emerald-500/60 dark:text-emerald-400/50" />
              <Input
                placeholder="Search by title, author, or category..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="border-0 bg-transparent pl-3 shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 placeholder:text-emerald-800/30 dark:placeholder:text-emerald-400/30"
              />
            </div>
          </div>
        </motion.div>


        {/* ─── Table ──────────────────────────────── */}
        <motion.div variants={itemVariants}>
          <Card className="overflow-hidden border-0 bg-white/70 shadow-sm backdrop-blur-md dark:bg-emerald-950/20">
            <div className="h-1 w-full bg-gradient-to-r from-emerald-500/60 via-teal-500/40 to-emerald-500/60" />
            <Table>
              <TableHeader>
                <TableRow className="border-b border-emerald-100 bg-gradient-to-r from-emerald-50/80 to-teal-50/80 hover:from-emerald-50/80 hover:to-teal-50/80 dark:border-emerald-900/30 dark:from-emerald-950/40 dark:to-teal-950/40 dark:hover:from-emerald-950/40 dark:hover:to-teal-950/40">
                  <TableHead className="w-[70px] font-bold text-emerald-700/70 dark:text-emerald-400/50">ID</TableHead>
                  <TableHead className="font-bold text-emerald-700/70 dark:text-emerald-400/50">Title</TableHead>
                  <TableHead className="font-bold text-emerald-700/70 dark:text-emerald-400/50">Author</TableHead>
                  <TableHead className="font-bold text-emerald-700/70 dark:text-emerald-400/50">Category</TableHead>
                  <TableHead className="text-right font-bold text-emerald-700/70 dark:text-emerald-400/50">Actions</TableHead>
                </TableRow>
              </TableHeader>


              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="h-28 text-center text-emerald-600/50 dark:text-emerald-400/40"
                    >
                      <div className="flex items-center justify-center gap-2">
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent" />
                        Loading books...
                      </div>
                    </TableCell>
                  </TableRow>
                ) : filteredBooks.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="h-28 text-center text-emerald-600/50 dark:text-emerald-400/40"
                    >
                      {searchQuery
                        ? "No books match your search."
                        : "No books found. Add your first book!"}
                    </TableCell>
                  </TableRow>
                ) : (
                  <AnimatePresence>
                    {filteredBooks.map((book, index) => (
                      <motion.tr
                        key={book.id}
                        variants={rowVariants}
                        initial="hidden"
                        animate="visible"
                        transition={{ delay: index * 0.04, duration: 0.35 }}
                        className="group border-b border-emerald-100/60 transition-colors duration-200 hover:bg-gradient-to-r hover:from-emerald-50/60 hover:to-teal-50/40 data-[state=selected]:bg-emerald-50 dark:border-emerald-900/20 dark:hover:from-emerald-950/40 dark:hover:to-teal-950/30"
                      >
                        <TableCell className="font-mono text-emerald-600/50 dark:text-emerald-400/40">
                          #{book.id}
                        </TableCell>
                        <TableCell className="font-semibold text-emerald-900 dark:text-emerald-100">{book.title}</TableCell>
                        <TableCell className="text-emerald-700/70 dark:text-emerald-300/60">
                          {book.author}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={`rounded-lg px-3 py-0.5 text-xs font-semibold backdrop-blur-sm ${categoryColor(book.category)}`}
                          >
                            {book.category}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => editBook(book)}
                              className="h-8 w-8 rounded-xl text-emerald-600/50 transition-all duration-200 hover:bg-emerald-500/10 hover:text-emerald-600 hover:shadow-sm dark:text-emerald-400/40 dark:hover:bg-emerald-500/15 dark:hover:text-emerald-400"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => openDeleteDialog(book.id)}
                              className="h-8 w-8 rounded-xl text-emerald-600/50 transition-all duration-200 hover:bg-red-500/10 hover:text-red-500 hover:shadow-sm dark:text-emerald-400/40 dark:hover:bg-red-500/15 dark:hover:text-red-400"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </TableCell>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                )}
              </TableBody>
            </Table>
          </Card>
        </motion.div>
      </motion.div>


      {/* ─── Add / Edit Dialog ──────────────────────── */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="overflow-hidden rounded-2xl border-0 bg-white/90 shadow-2xl shadow-emerald-500/10 backdrop-blur-xl dark:bg-[#0f1a15]/90 dark:shadow-emerald-500/5 sm:max-w-[460px]">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-500" />
          <DialogHeader className="pt-2">
            <DialogTitle className="flex items-center gap-2.5 text-emerald-800 dark:text-emerald-200">
              {editId ? (
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/10 dark:bg-emerald-500/15">
                  <Pencil className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                </div>
              ) : (
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/10 dark:bg-emerald-500/15">
                  <Plus className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                </div>
              )}
              {editId ? "Edit Book" : "Add New Book"}
            </DialogTitle>
            <DialogDescription className="text-emerald-700/50 dark:text-emerald-400/40">
              {editId
                ? "Update the book details below."
                : "Fill in the details to add a new book to your library."}
            </DialogDescription>
          </DialogHeader>


          <div className="flex flex-col gap-4 py-2">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-emerald-800/80 dark:text-emerald-300/70">
                Title
              </label>
              <Input
                placeholder="Enter book title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="rounded-xl border-emerald-200/60 bg-emerald-50/30 placeholder:text-emerald-700/25 focus-visible:border-emerald-400 focus-visible:ring-emerald-500/20 dark:border-emerald-800/30 dark:bg-emerald-950/20 dark:placeholder:text-emerald-400/25 dark:focus-visible:border-emerald-600 dark:focus-visible:ring-emerald-500/15"
              />
            </div>


            <div className="space-y-2">
              <label className="text-sm font-semibold text-emerald-800/80 dark:text-emerald-300/70">
                Author
              </label>
              <Input
                placeholder="Enter author name"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className="rounded-xl border-emerald-200/60 bg-emerald-50/30 placeholder:text-emerald-700/25 focus-visible:border-emerald-400 focus-visible:ring-emerald-500/20 dark:border-emerald-800/30 dark:bg-emerald-950/20 dark:placeholder:text-emerald-400/25 dark:focus-visible:border-emerald-600 dark:focus-visible:ring-emerald-500/15"
              />
            </div>


            <div className="space-y-2">
              <label className="text-sm font-semibold text-emerald-800/80 dark:text-emerald-300/70">
                Category
              </label>
              <Input
                placeholder="Enter category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="rounded-xl border-emerald-200/60 bg-emerald-50/30 placeholder:text-emerald-700/25 focus-visible:border-emerald-400 focus-visible:ring-emerald-500/20 dark:border-emerald-800/30 dark:bg-emerald-950/20 dark:placeholder:text-emerald-400/25 dark:focus-visible:border-emerald-600 dark:focus-visible:ring-emerald-500/15"
              />
            </div>
          </div>


          <DialogFooter className="gap-2 pt-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setOpen(false)}
              className="rounded-xl border-emerald-200/60 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-800/30 dark:text-emerald-300 dark:hover:bg-emerald-900/30"
            >
              Cancel
            </Button>
            <Button
              onClick={editId ? updateBook : addBook}
              disabled={!title.trim() || !author.trim() || !category.trim()}
              className="gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 shadow-md shadow-emerald-500/20 transition-all hover:from-emerald-500 hover:to-teal-500 hover:shadow-lg hover:shadow-emerald-500/25 disabled:opacity-50 disabled:shadow-none dark:from-emerald-500 dark:to-teal-500 dark:shadow-emerald-500/10 dark:hover:from-emerald-400 dark:hover:to-teal-400"
            >
              {editId ? (
                <>
                  <Pencil className="h-3.5 w-3.5" />
                  Update Book
                </>
              ) : (
                <>
                  <Plus className="h-3.5 w-3.5" />
                  Save Book
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>


      {/* ─── Delete Confirmation Dialog ─────────────── */}
      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent className="overflow-hidden rounded-2xl border-0 bg-white/90 shadow-2xl backdrop-blur-xl dark:bg-[#0f1a15]/90">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-red-500 via-rose-500 to-red-500" />
          <AlertDialogHeader className="pt-2">
            <AlertDialogTitle className="flex items-center gap-2.5 text-red-800 dark:text-red-300">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-red-500/10 dark:bg-red-500/15">
                <Trash2 className="h-3.5 w-3.5 text-red-600 dark:text-red-400" />
              </div>
              Delete Book?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-red-700/50 dark:text-red-400/40">
              This action cannot be undone. The book will be permanently removed
              from your library.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl border-emerald-200/60 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-800/30 dark:text-emerald-300 dark:hover:bg-emerald-900/30">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="rounded-xl bg-gradient-to-r from-red-600 to-rose-600 shadow-md shadow-red-500/20 transition-all hover:from-red-500 hover:to-rose-500 hover:shadow-lg hover:shadow-red-500/25 dark:from-red-500 dark:to-rose-500 dark:shadow-red-500/10 dark:hover:from-red-400 dark:hover:to-rose-400"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}


export default App;



