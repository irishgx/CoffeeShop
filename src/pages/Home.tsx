import React, { useRef, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Hero from '../components/Hero';
import VisitUsSection from '../components/VisitUsSection';
import { getTodaysSchedule } from '../utils/scheduleUtils';
import { MapPin, BookOpen, Utensils, Mail, ShoppingBag } from 'lucide-react';
import visitUsLocations from '../components/visitUsLocations';

// --- Constants and Utilities ---
const scheduleData = visitUsLocations;
const todaySchedule = getTodaysSchedule(scheduleData);

const getMapCoords = (address: string): { lat: number; lng: number } => {
  if (address.includes('123 Court St')) return { lat: 40.567, lng: -89.644 };
  if (address.includes('456 River Rd')) return { lat: 40.568, lng: -89.650 };
  if (address.includes('789 Park Ave')) return { lat: 40.570, lng: -89.660 };
  return { lat: 40.567, lng: -89.644 };
};

// --- Home Page Component ---
const Home: React.FC = () => {
  const [mapCoords, setMapCoords] = useState(getMapCoords(todaySchedule.address));
  const mapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMapCoords(getMapCoords(todaySchedule.address));
  }, []);

  const [mapUrl, setMapUrl] = useState<string>(`https://maps.google.com/maps?q=${mapCoords.lat},${mapCoords.lng}&z=15&output=embed`);

  const handleViewOnMap = (address: string, locationUrl?: string) => {
    if (locationUrl) {
      setMapUrl(locationUrl);
    } else {
      const newCoords = getMapCoords(address);
      setMapCoords(newCoords);
      setMapUrl(`https://maps.google.com/maps?q=${newCoords.lat},${newCoords.lng}&z=15&output=embed`);
    }
    mapRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <Hero />

      {/* Visit Us Section */}
      <VisitUsSection paddingY="md" onViewOnMap={handleViewOnMap} />

      {/* Map Section */}
      <section id="map" ref={mapRef} className="w-full bg-background py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-foreground mb-4">Our Location</h2>
            <p className="text-lg text-muted-foreground mb-6">
              Visit us at our convenient locations. Click 'View on map' to see specific branches.
            </p>
            <div className="w-full h-72 md:h-96 rounded-lg overflow-hidden shadow-xl mx-auto ring-1 ring-border">
              <iframe
                title="Coffee Shop Location"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen={false}
                loading="lazy"
                className="bg-muted"
                src={mapUrl}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Our Specialties Section */}
      <section className="pt-12 pb-16 bg-muted">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-foreground mb-4">Our Specialties</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Where premium beans meet careful hands — for coffee worth savoring.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { title: 'The Craft of Brewing', description: 'Carefully brewed to unlock the full flavor of every bean.', image: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80', link: '/menu#single-origin', rating: '4.9/5 (120+ reviews)' },
              { title: 'Signature Drinks', description: 'One-of-a-kind flavors, made with craft and creativity.', image: 'https://plus.unsplash.com/premium_photo-1661963739431-51ebfe9bb226?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', link: '/menu#blends', rating: '4.8/5 (95+ reviews)' },
              { title: 'Mobile Coffee Bar Experience', description: 'Your mobile café - roasted beans, crafted drinks, and coffeehouse energy on the go.', image: 'https://media.istockphoto.com/id/1147803687/photo/coffee-equipments-with-various-sizes-of-drip-coffee-cups-drip-paper-and-espresso-machine-on.jpg?s=1024x1024&w=is&k=20&c=cgZn2k_IFPBpx-tED1GYOGAl0cAQqvVzG5MaRSKx8eU=', link: '/shop', rating: '4.7/5 (85+ reviews)' },
            ].map((item, index) => (
              <div key={index} className="group bg-card rounded-xl shadow-custom-lg dark:shadow-2xl transition-all duration-300 overflow-hidden ring-1 ring-white/10 hover:shadow-xl dark:hover:shadow-[0_35px_60px_-15px_rgba(0,0,0,0.3)] hover:ring-white/20">
                <div className="h-48 overflow-hidden">
                  <img src={item.image} alt={item.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                </div>
                <div className="p-6">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-semibold text-card-foreground">{item.title}</h3>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">{item.rating}</span>
                  </div>
                  <p className="text-muted-foreground mb-4">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About Us Preview */}
      <section className="py-16 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:grid lg:grid-cols-2 lg:gap-12 items-center">
            <div className="mb-10 lg:mb-0">
              <img src="https://images.unsplash.com/photo-1459755486867-b55449bb39ff?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80" alt="Our Coffee Shop Interior" className="rounded-lg shadow-xl w-full h-auto" />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-foreground mb-6">Our Story</h2>
              <p className="text-muted-foreground mb-6">Born from a love of roasting coffee just for fun, our journey began with small batches crafted in simple pans. That passion has grown into a mobile coffee bar dedicated to serving thoughtfully sourced beans and carefully prepared drinks wherever our community gathers.</p>
              <p className="text-muted-foreground mb-8">We focus on sustainability and ethical sourcing, building direct relationships to ensure every cup reflects both quality and integrity. From bean to cup, our mission is simple: premium coffee, crafted with care.</p>
              <Link to="/about" className="group inline-flex items-center justify-center px-6 py-3 text-base font-medium rounded-lg text-white bg-primary hover:bg-primary/90 active:bg-primary/95 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-2 transition-all duration-300 no-underline" style={{ textDecoration: 'none' }}>
                <span className="flex items-center">
                  <BookOpen className="mr-2 w-5 h-5 text-primary-foreground transition-transform duration-300 ease-in-out will-change-transform group-hover:-rotate-[18deg] group-hover:scale-110 group-hover:text-amber-300" aria-hidden="true" style={{ willChange: 'transform' }}
                />
                  <span className="no-underline">Learn Our Story</span>
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Menu Items */}
      <section className="pt-12 pb-16 bg-muted">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-foreground mb-4">Customer Favorites</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">Discover our most loved drinks and treats</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { name: 'Caramel Macchiato', description: 'Rich espresso with vanilla-flavored syrup, steamed milk and caramel drizzle', price: '$4.99', image: 'https://cdn.salla.sa/DPYKd/upVsEXInacOAdTKA7zNgp8XKUZ1HvxWZR4zBb4IA.png' },
              { name: 'Cold Brew', description: 'Smooth, cold-brewed coffee served over ice', price: '$3.99', image: 'https://wholefoodsoulfoodkitchen.com/wp-content/uploads/2022/10/cold-brew-concentrate.jpg' },
              { name: 'Avocado Toast', description: 'Sourdough bread with smashed avocado, cherry tomatoes, and feta', price: '$8.99', image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80' },
              { name: 'Chocolate Croissant', description: 'Buttery, flaky croissant with rich chocolate filling', price: '$3.49', image: 'https://images.unsplash.com/photo-1612201142855-7873bc1461b4?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80' },
            ].map((item, index) => (
              <div key={index} className="group bg-card rounded-lg shadow-custom-lg dark:shadow-2xl transition-shadow duration-300 overflow-hidden ring-1 ring-white/10 hover:shadow-xl dark:hover:shadow-[0_35px_60px_-15px_rgba(0,0,0,0.3)] hover:ring-white/20">
                <div className="h-40 overflow-hidden">
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                </div>
                <div className="p-4">
                  <div className="flex justify-between items-start">
                    <h3 className="text-lg font-semibold text-card-foreground">{item.name}</h3>
                    <span className="text-amber-600 dark:text-amber-400 font-medium">{item.price}</span>
                  </div>
                  <p className="text-muted-foreground text-sm mt-1">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-12 text-center">
            <Link to="/menu" className="group inline-flex items-center justify-center px-6 py-3 text-base font-medium rounded-lg text-white bg-primary hover:bg-primary/90 active:bg-primary/95 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-2 transition-all duration-300 no-underline" style={{ textDecoration: 'none' }}>
              <span className="flex items-center">
                <Utensils className="mr-2 w-5 h-5 text-primary-foreground transition-transform duration-300 ease-in-out will-change-transform group-hover:-rotate-[18deg] group-hover:scale-110 group-hover:text-amber-300" aria-hidden="true" style={{ willChange: 'transform' }}
                />
                <span className="no-underline">View Full Menu</span>
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* Newsletter Signup */}
      <section className="py-16 bg-background">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-foreground mb-4">Stay Updated</h2>
          <p className="text-lg text-muted-foreground mb-8">Subscribe to our newsletter for the latest updates, special offers, and events</p>
          <form className="max-w-md mx-auto">
            <div className="flex flex-col sm:flex-row gap-3">
              <input 
                type="email" 
                placeholder="Enter your email" 
                className="flex-1 px-4 py-3 rounded-lg border border-border bg-background text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary focus:border-primary transition-all duration-200" 
                required 
              />
              <button type="submit" className="group inline-flex items-center justify-center px-6 py-3 text-base font-medium rounded-lg text-primary-foreground bg-primary hover:bg-primary/90 active:bg-primary/95 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-2 transition-all duration-300">
                <span className="flex items-center">
                  <Mail className="mr-2 w-5 h-5 text-primary-foreground transition-transform duration-300 ease-in-out will-change-transform group-hover:-rotate-[18deg] group-hover:scale-110 group-hover:text-amber-300" aria-hidden="true" style={{ willChange: 'transform' }}
                  />
                  <span>Subscribe</span>
                </span>
              </button>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">We respect your privacy. Unsubscribe at any time.</p>
          </form>
        </div>
      </section>

      {/* --- Sticky Bottom Action Bar for Mobile --- */}
      {/* This bar is hidden on medium screens and up (md:hidden) */}
      <div className="fixed bottom-0 left-0 right-0 z-50 p-2 sm:p-3 bg-background/95 backdrop-blur-md border-t border-border md:hidden shadow-lg mobile-action-bar">
        <div className="flex items-center gap-2 sm:gap-3">
          
          {/* Order Now Button - Primary Action */}
          <Link
            to="/menu"
            className="group flex-1 inline-flex items-center justify-center px-3 py-2.5 sm:px-4 sm:py-3 text-sm sm:text-base font-semibold text-white bg-primary rounded-lg shadow-md hover:bg-primary/90 active:bg-primary/95 transition-all duration-200 mobile-action-button"
          >
            <span className="flex items-center">
              <ShoppingBag 
                className="mr-1.5 sm:mr-2 h-4 w-4 sm:h-5 sm:w-5 transition-all duration-300 ease-in-out group-hover:scale-110 group-hover:-translate-y-0.5 group-hover:text-amber-300 mobile-action-button-icon" 
                aria-hidden="true" 
              />
              <span className="hidden sm:inline">Order Now</span>
              <span className="sm:hidden">Order</span>
            </span>
          </Link>

          {/* Events Button - Secondary Action */}
          <Link
            to="/events"
            className="group flex-1 inline-flex items-center justify-center px-3 py-2.5 sm:px-4 sm:py-3 text-sm sm:text-base font-medium text-primary dark:text-amber-300 bg-card rounded-lg ring-1 ring-inset ring-border hover:bg-muted hover:ring-primary/30 transition-all duration-200 mobile-action-button"
          >
            <span className="flex items-center">
              <BookOpen 
                className="mr-1.5 sm:mr-2 h-4 w-4 sm:h-5 sm:w-5 transition-transform duration-300 ease-in-out group-hover:-rotate-[18deg] group-hover:scale-110 mobile-action-button-icon" 
                aria-hidden="true" 
              />
              <span>Events</span>
            </span>
          </Link>

          {/* Directions Button - Icon Only */}
          <a
            href={`https://maps.google.com/maps?q=${mapCoords.lat},${mapCoords.lng}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-shrink-0 p-2.5 sm:p-3 bg-muted text-muted-foreground rounded-full shadow-md hover:bg-border hover:text-foreground transition-all duration-200"
            aria-label="Get Directions"
          >
            <MapPin className="h-5 w-5 sm:h-6 sm:w-6 mobile-action-button-icon" />
          </a>
        </div>
      </div>
    </div>
  );
};

export default Home;