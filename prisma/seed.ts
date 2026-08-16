import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";

const { Pool } = pg;

const pool = new Pool({ connectionString: process.env.DATABASE_POSTGRES_URL });
const adapter = new PrismaPg(pool);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const prisma = new PrismaClient({ adapter }) as any;

async function main() {
    console.log("🌱 Seeding database...");

    // Default user
    await prisma.user.upsert({
        where: { deviceId: "default-siri" },
        update: { name: "Siri" },
        create: {
            deviceId: "default-siri",
            name: "Siri",
            xp: 0,
            streak: 0,
        },
    });
    console.log("✅ Created default user: Siri");

    // Modules
    const modules = await Promise.all([
        prisma.module.upsert({
            where: { id: "m1" },
            update: {},
            create: {
                id: "m1", order: 1, title: "Python Basics", category: "basics",
                description: "Variables, data types, operators, and basic I/O",
                content: "# Python Basics\n\nLearn the fundamentals of Python...", xpReward: 100,
            },
        }),
        prisma.module.upsert({
            where: { id: "m2" }, update: {},
            create: { id: "m2", order: 2, title: "Control Flow", category: "basics", description: "if/else, loops, comprehensions", content: "# Control Flow", xpReward: 100 },
        }),
        prisma.module.upsert({
            where: { id: "m3" }, update: {},
            create: { id: "m3", order: 3, title: "Functions & Scope", category: "functions", description: "Functions, closures, decorators", content: "# Functions", xpReward: 100 },
        }),
        prisma.module.upsert({
            where: { id: "m4" }, update: {},
            create: { id: "m4", order: 4, title: "OOP in Python", category: "oop", description: "Classes, inheritance, special methods", content: "# OOP", xpReward: 100 },
        }),
        prisma.module.upsert({
            where: { id: "m5" }, update: {},
            create: { id: "m5", order: 5, title: "Data Structures", category: "data-structures", description: "Stack, Queue, LinkedList", content: "# Data Structures", xpReward: 100 },
        }),
    ]);
    console.log(`✅ Created ${modules.length} modules`);

    // Quiz questions
    const quizData = [
        { id: "quiz1", question: "What is the output of type([])?", options: JSON.stringify(["array", "list", "tuple", "dict"]), answer: 1, explanation: "Square brackets create a list." },
        { id: "quiz2", question: "Which keyword creates a generator?", options: JSON.stringify(["return", "yield", "async", "lambda"]), answer: 1, explanation: "yield makes a function a generator." },
        { id: "quiz3", question: "What does *args capture?", options: JSON.stringify(["keyword args as dict", "positional args as tuple", "all args as list", "first arg only"]), answer: 1, explanation: "*args collects positional args into a tuple." },
        { id: "quiz4", question: "What is the GIL in Python?", options: JSON.stringify(["Global Input Layer", "Global Interpreter Lock", "Generic Iteration Logic", "Graph Interface Library"]), answer: 1, explanation: "GIL prevents multiple threads from running Python bytecode simultaneously." },
        { id: "quiz5", question: "Time complexity of dict lookup?", options: JSON.stringify(["O(n)", "O(log n)", "O(1) average", "O(n²)"]), answer: 2, explanation: "Python dicts use hash tables — O(1) average lookup." },
    ];

    for (const q of quizData) {
        await prisma.quiz.upsert({ where: { id: q.id }, update: {}, create: q });
    }
    console.log(`✅ Created ${quizData.length} quiz questions`);

    // Flashcards
    const flashcardData = [
        { id: "f1", category: "oop", front: "@classmethod vs @staticmethod?", back: "@classmethod gets cls, can access class state. @staticmethod has no implicit first arg — just a namespaced function.", hint: "Which one knows about the class?" },
        { id: "f2", category: "basics", front: "List vs Tuple difference?", back: "Lists are mutable. Tuples are immutable. Tuples are faster and can be dict keys.", hint: "mutable vs immutable" },
        { id: "f3", category: "advanced", front: "What is __slots__?", back: "Replaces __dict__ with a fixed attribute set. 40% less memory, faster attribute access. No dynamic attributes.", hint: "Memory optimization technique" },
        { id: "f4", category: "concurrency", front: "threading vs multiprocessing?", back: "threading shares memory but GIL-limited (I/O-bound). multiprocessing = separate processes, CPU-bound.", hint: "GIL is the key" },
        { id: "f5", category: "data-structures", front: "Dict insertion time complexity?", back: "O(1) average case (hash table). O(n) worst case (collisions).", hint: "Hash tables" },
        { id: "f6", category: "functions", front: "What is a closure?", back: "A nested function that remembers outer scope variables after the outer function returns.", hint: "Closes over variables" },
    ];

    for (const f of flashcardData) {
        await prisma.flashcard.upsert({ where: { id: f.id }, update: {}, create: f });
    }
    console.log(`✅ Created ${flashcardData.length} flashcards`);

    console.log("🎉 Seeding complete!");
}

main()
    .then(async () => { await prisma.$disconnect(); await pool.end(); })
    .catch(async (e) => { console.error(e); await prisma.$disconnect(); await pool.end(); process.exit(1); });
