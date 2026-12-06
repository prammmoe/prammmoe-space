interface Book {
  cover: string
  title: string
  author: string
  status: 'Finished' | 'Ongoing'
}

interface ReadingShelf {
  id: string
  title: string
  books: Book[]
}

export const readingShelves: ReadingShelf[] = [
  {
    id: 'general-reading',
    title: 'General reading',
    books: [
      { cover: 'by-the-river-piedra', title: 'By the River Piedra I Sat Down and Wept', author: 'Paulo Coelho', status: 'Finished' },
      { cover: 'the-alchemist', title: 'The Alchemist', author: 'Paulo Coelho', status: 'Finished' },
      { cover: 'the-psychology-of-money', title: 'The Psychology of Money', author: 'Morgan Housel', status: 'Ongoing' },
      { cover: 'atomic-habits', title: 'Atomic Habits', author: 'James Clear', status: 'Ongoing' },
      { cover: 'bumi-manusia', title: 'Bumi Manusia', author: 'Pramoedya Ananta Toer', status: 'Ongoing' },
      { cover: 'jejak-langkah', title: 'Jejak Langkah', author: 'Pramoedya Ananta Toer', status: 'Ongoing' },
      { cover: 'animal-farm', title: 'Animal Farm', author: 'George Orwell', status: 'Finished' },
      { cover: 'the-mountain-is-you', title: 'The Mountain Is You', author: 'Brianna Wiest', status: 'Ongoing' },
      { cover: 'funiculi-funicula', title: 'Funiculi Funicula', author: 'Toshikazu Kawaguchi', status: 'Ongoing' },
      { cover: 'learning-how-to-learn', title: 'Learning How to Learn', author: 'Barbara Oakley, Terrence Sejnowski & Alistair McConville', status: 'Ongoing' },
      { cover: 'rumah-kaca', title: 'Rumah Kaca', author: 'Pramoedya Ananta Toer', status: 'Ongoing' },
      { cover: 'islam-otoritarianisme-dan-ketertinggalan', title: 'Islam, Otoritarianisme, dan Ketertinggalan', author: 'Ahmet T. Kuru', status: 'Ongoing' },
      { cover: 'filosofi-teras', title: 'Filosofi Teras', author: 'Henry Manampiring', status: 'Ongoing' },
      { cover: 'the-psychology-of-women', title: 'The Psychology of Women', author: 'Nevzat Tarhan', status: 'Ongoing' },
    ],
  },
  {
    id: 'programming',
    title: 'Programming',
    books: [
      { cover: 'clean-code', title: 'Clean Code', author: 'Robert C. Martin', status: 'Ongoing' },
      { cover: 'clean-architecture', title: 'Clean Architecture', author: 'Robert C. Martin', status: 'Ongoing' },
      { cover: 'naming-things', title: 'Naming Things', author: 'Tom Benner', status: 'Ongoing' },
      { cover: 'refactoring', title: 'Refactoring', author: 'Martin Fowler', status: 'Ongoing' },
      { cover: 'the-c-programming-language', title: 'The C Programming Language (ANSI C)', author: 'Brian W. Kernighan & Dennis M. Ritchie', status: 'Ongoing' },
      { cover: 'grokking-algorithms', title: 'Grokking Algorithms', author: 'Aditya Y. Bhargava', status: 'Ongoing' },
    ],
  },
]
