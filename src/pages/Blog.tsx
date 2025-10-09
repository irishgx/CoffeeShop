import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';

// Mock Blog Posts Data
const mockBlogPosts = [
  {
    id: 1,
    title: "The Art of the Perfect Pour-Over",
    summary: "Discover the secrets to brewing a single, perfect cup of coffee at home with our step-by-step guide.",
    date: "Sep 20, 2025",
    image: "https://images.unsplash.com/photo-1459755486867-b55449bb39ff?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
    tags: ["Brewing", "Guide", "Home"]
  },
  {
    id: 2,
    title: "Meet the Roaster: Our New Ethiopian Yirgacheffe",
    summary: "We sit down with our local roaster to explore the bright, fruity notes of our latest single-origin bean.",
    date: "Sep 10, 2025",
    image: "https://images.unsplash.com/photo-1511920170033-f8396924c348?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
    tags: ["Beans", "Roaster", "New Arrival"]
  },
  {
    id: 3,
    title: "Seasonal Menu Launch: Pumpkin Spice and Beyond",
    summary: "A deep dive into the flavors and ingredients of our cozy fall menu, including new pastries and drinks.",
    date: "Aug 28, 2025",
    image: "https://images.unsplash.com/photo-1634555471746-b572c7deef06?q=80&w=735&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    tags: ["Seasonal", "Menu", "Food"]
  },
];

const Blog: React.FC = () => {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  return (
    <div className="py-16 bg-background min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Section */}
        <header className="text-center mb-16">
          <h1 className="text-5xl font-extrabold text-foreground mb-4">
            The Daily Grind Blog
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Stories, tips, and insights from your favorite local coffee spot.
          </p>
        </header>

        {/* Blog Posts Grid */}
        <main className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {mockBlogPosts.map((post) => (
            <article key={post.id} className="bg-card rounded-xl shadow-xl overflow-hidden group transition-all duration-300 hover:shadow-2xl hover:-translate-y-1">
              {/* Image */}
              <div className="h-48 overflow-hidden">
                <img
                  src={post.image}
                  alt={post.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
              </div>

              {/* Content */}
              <div className="p-6">
                <div className="flex items-center justify-between text-sm text-muted-foreground mb-2">
                  <span className="font-medium text-primary">{post.date}</span>
                  <div className="space-x-2">
                    {post.tags.map((tag) => (
                      <span key={tag} className="inline-flex items-center rounded-full bg-primary/10 px-3 py-0.5 text-xs font-medium text-primary">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <Link to={`/blog/${post.id}`} className="block">
                  <h2 className="text-2xl font-bold text-card-foreground mb-3 transition-colors duration-200 group-hover:text-primary line-clamp-2">
                    {post.title}
                  </h2>
                </Link>
                
                <p className="text-muted-foreground mb-4 line-clamp-3">
                  {post.summary}
                </p>

                <Link 
                  to={`/blog/${post.id}`} 
                  className="inline-flex items-center text-base font-medium text-primary hover:text-primary/80 transition-colors"
                >
                  Read full article 
                  <span className="ml-1 transition-transform group-hover:translate-x-1" aria-hidden="true">
                    &rarr;
                  </span>
                </Link>
              </div>
            </article>
          ))}
        </main>

        {/* Footer CTA (Simulated Pagination) */}
        <div className="mt-16 text-center">
          <button 
            type="button" 
            className="px-6 py-3 text-base font-medium rounded-lg text-white bg-primary hover:bg-primary/90 active:bg-primary/95 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-2 transition-all duration-300"
          >
            Load More Posts
          </button>
        </div>
      </div>
    </div>
  );
};

export default Blog;
