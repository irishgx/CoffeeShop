import React, { useState, useEffect } from "react";
import { FaMapMarkerAlt, FaMoneyBillWave, FaClock, FaCalendarAlt, FaPlug, FaUsers, FaConciergeBell, FaEnvelope, FaPhone, FaWifi, FaWheelchair, FaParking, FaPaw, FaFacebook, FaInstagram, FaTwitter } from 'react-icons/fa';
import PageHero from '../components/PageHero';
import { Send } from 'lucide-react';

// ========================
// FAQ Icons
// ========================
const iconMap = {
  LocationIcon: FaMapMarkerAlt,
  MoneyIcon: FaMoneyBillWave,
  ClockIcon: FaClock,
  EventIcon: FaCalendarAlt,
  PowerIcon: FaPlug,
  PeopleIcon: FaUsers,
  ServiceIcon: FaConciergeBell,
  CalendarIcon: FaCalendarAlt,
};

type IconKey = keyof typeof iconMap;

// ========================
// FAQ Data
// ========================
interface FAQ {
  question: string;
  answer: string;
  icon: IconKey;
  testimonial?: string;
}

const faqs: FAQ[] = [
  {
    question: "Where are you located?",
    answer: "123 State Street, Pekin, IL 61554",
    icon: "LocationIcon",
  },
  {
    question: "What are your hours?",
    answer: "Mon–Fri 7am–6pm, Sat 8am–2pm, Sun closed.",
    icon: "ClockIcon",
  },
  {
    question: "Do you take reservations for events?",
    answer: "Yes! Email us or call and we’ll help you plan.",
    icon: "CalendarIcon",
    testimonial: "They made our meetup seamless!",
  },
];

// ========================
// Accordion Item Component
// ========================
const AccordionItem: React.FC<{ faq: FAQ; idx: number }> = ({ faq, idx }) => {
  const [open, setOpen] = useState(false);
  const IconComponent = iconMap[faq.icon];

  return (
    <div className="bg-card shadow-md rounded-lg overflow-hidden transition-all duration-300 hover:shadow-lg">
      <button
        className={`w-full flex items-center justify-between p-3 focus:outline-none transition-all duration-300 ${
          open ? "bg-muted" : ""
        }`}
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={`faq-panel-${idx}`}
        type="button"
      >
        <span className="flex items-center text-base font-semibold text-card-foreground">
          <IconComponent className="w-5 h-5 text-primary mr-3 flex-shrink-0" />
          {faq.question}
        </span>
        <svg
          className={`w-5 h-5 ml-2 text-muted-foreground transition-transform duration-300 ${
            open ? "rotate-180" : ""
          }`}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      <div
        id={`faq-panel-${idx}`}
        className={`px-3 pb-3 pt-1 text-muted-foreground text-sm transition-all duration-300 ease-in-out ${
          open ? "max-h-96 opacity-100" : "max-h-0 opacity-0 overflow-hidden"
        }`}
      >
        <p>{faq.answer}</p>
        {faq.testimonial && (
          <div className="mt-4 text-sm italic text-primary">“{faq.testimonial}”</div>
        )}
      </div>
    </div>
  );
};

// ========================
// Contact Page Component
// ========================
const Contact: React.FC = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "work",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      // TODO: replace with your API/email integration
      console.log("Contact form submitted:", formData);
      setIsSubmitting(false);
      setSubmitSuccess(true);
      setFormData({ name: "", email: "", subject: "work", message: "" });
    }, 1500);
  };

  const contactLinks = [
    { icon: FaFacebook, href: "#", label: "Facebook" },
    { icon: FaInstagram, href: "#", label: "Instagram" },
    { icon: FaTwitter, href: "#", label: "Twitter" },
  ];

  return (
    <div className="bg-background min-h-screen">
      {/* Hero */}
      <PageHero
        title="Contact Us"
        subtitle="We'd love to hear from you"
        imageUrl="https://images.unsplash.com/uploads/141103282695035fa1380/95cdfeef?q=80&w=2030&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
        imagePosition="center"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Contact Info (Left Column) */}
        <div className="lg:col-span-1">
          <div className="space-y-8">

            {/* Contact Details */}
            <div className="bg-card p-6 sm:p-8 rounded-2xl shadow-custom-lg dark:shadow-lg">
              <h2 className="text-2xl sm:text-3xl font-bold text-card-foreground mb-6">Get In Touch</h2>
              
              <div className="space-y-5">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-8 h-8 bg-primary/10 text-primary rounded-lg flex items-center justify-center">
                    <FaPhone className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-card-foreground">Call Us</h3>
                    <a href="tel:+15558675309" className="text-sm text-primary hover:underline">(555) 867-5309</a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-8 h-8 bg-primary/10 text-primary rounded-lg flex items-center justify-center">
                    <FaEnvelope className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-card-foreground">Email Us</h3>
                    <a href="mailto:info@unchartedgrounds.com" className="text-sm text-primary hover:underline">info@unchartedgrounds.com</a>
                  </div>
                </div>
              </div>

              <hr className="my-6 border-border" />

              <div>
                <h3 className="text-lg font-semibold text-card-foreground mb-3">Our Hours</h3>
                <ul className="text-muted-foreground space-y-1.5 text-sm sm:text-base">
                  <li className="flex justify-between"><span>Mon–Fri</span><span className="font-medium text-card-foreground">7:00a – 6:00p</span></li>
                  <li className="flex justify-between"><span>Sat</span><span className="font-medium text-card-foreground">8:00a – 2:00p</span></li>
                  <li className="flex justify-between"><span>Sun</span><span className="font-medium text-card-foreground">Closed</span></li>
                </ul>
              </div>

              <hr className="my-6 border-border" />

              <div>
                <h3 className="text-lg font-semibold text-card-foreground mb-3">Amenities</h3>
                <ul className="grid grid-cols-2 gap-y-2 gap-x-4 text-muted-foreground text-sm sm:text-base">
                  <li className="flex items-center gap-2"><FaWifi className="text-primary flex-shrink-0" />Free Wi-Fi</li>
                  <li className="flex items-center gap-2"><FaWheelchair className="text-primary flex-shrink-0" />Accessibility</li>
                  <li className="flex items-center gap-2"><FaParking className="text-primary flex-shrink-0" />Parking</li>
                  <li className="flex items-center gap-2"><FaPaw className="text-primary flex-shrink-0" />Pet Friendly</li>
                </ul>
              </div>

              <hr className="my-6 border-border" />

              <div>
                <h3 className="text-lg font-semibold text-card-foreground mb-3">Follow Us</h3>
                <div className="flex gap-4">
                  {contactLinks.map((link, index) => (
                    <a key={index} href={link.href} aria-label={link.label} className="text-muted-foreground hover:text-primary transition-colors duration-200">
                      <link.icon className="w-6 h-6" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Form & FAQ (Right Column) */}
        <div className="lg:col-span-2">
          <div className="space-y-12">
            {/* Contact Form */}
            <div className="bg-card shadow-custom-lg dark:shadow-lg rounded-2xl p-8">
              <h2 className="text-2xl font-semibold text-card-foreground mb-6">Send us a message</h2>
              {submitSuccess ? (
                <div className="text-center py-12 transition-all duration-500 ease-in-out">
                  <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-primary text-primary-foreground">
                    <svg className="h-8 w-8 text-primary-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <h3 className="mt-4 text-2xl font-medium text-card-foreground">Thank you for your message!</h3>
                  <p className="mt-2 text-muted-foreground">We've received your message and will get back to you soon.</p>
                  <div className="mt-6 flex justify-center">
                    <button
                      type="button"
                      onClick={() => setSubmitSuccess(false)}
                      className="group inline-flex items-center justify-center px-6 py-3 text-base font-medium rounded-lg text-white bg-primary hover:bg-primary/90 active:bg-primary/95 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-2 transition-all duration-300 no-underline"
                      style={{ textDecoration: 'none' }}
                    >
                      <span className="flex items-center">
                        <Send className="mr-2 w-5 h-5 text-primary-foreground transition-transform duration-300 ease-in-out will-change-transform group-hover:-rotate-[18deg] group-hover:scale-110 group-hover:text-amber-300" style={{ willChange: 'transform' }} aria-hidden="true" />
                        <span>Send Another Message</span>
                      </span>
                    </button>
                  </div>
                </div>
              ) : (
                <form className="space-y-6" onSubmit={handleSubmit} noValidate>
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-muted-foreground">
                      Name
                    </label>
                    <input
                      id="name"
                      name="name"
                      type="text"
                      required
                      value={formData.name}
                      onChange={handleChange}
                      className="mt-1 block w-full rounded-md border-input bg-background text-foreground shadow-sm focus:border-ring focus:ring-ring"
                      placeholder="Jane Doe"
                      autoComplete="name"
                    />
                  </div>

                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-muted-foreground">
                      Email
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      className="mt-1 block w-full rounded-md border-input bg-background text-foreground shadow-sm focus:border-ring focus:ring-ring"
                      placeholder="you@example.com"
                      autoComplete="email"
                    />
                  </div>

                  <div>
                    <label htmlFor="subject" className="block text-sm font-medium text-muted-foreground">
                      Subject
                    </label>
                    <select
                      id="subject"
                      name="subject"
                      value={formData.subject}
                      onChange={handleChange}
                      className="mt-1 block w-full rounded-md border-input bg-background text-foreground shadow-sm focus:border-ring focus:ring-ring"
                    >
                      <option value="work">Work inquiry</option>
                      <option value="events">Events</option>
                      <option value="general">General</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="message" className="block text-sm font-medium text-muted-foreground">
                      Message
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      required
                      rows={5}
                      value={formData.message}
                      onChange={handleChange}
                      className="mt-1 block w-full rounded-md border-input bg-background text-foreground shadow-sm focus:border-ring focus:ring-ring"
                      placeholder="How can we help?"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={formData.name === '' || formData.email === '' || formData.message === '' || isSubmitting}
                    className={`group w-full inline-flex items-center justify-center px-6 py-3 text-base font-medium rounded-lg text-white bg-primary hover:bg-primary/90 active:bg-primary/95 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-2 transition-all duration-200 no-underline hover:no-underline ${formData.name === '' || formData.email === '' || formData.message === '' || isSubmitting ? 'bg-primary/80 cursor-not-allowed' : ''}`}
                  >
                    {isSubmitting ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <span>Sending...</span>
                      </>
                    ) : (
                      <span className="flex items-center">
                        <Send className="mr-2 w-5 h-5 text-primary-foreground transition-transform duration-300 ease-in-out will-change-transform group-hover:-rotate-[18deg] group-hover:scale-110 group-hover:text-amber-300" style={{ willChange: 'transform' }} aria-hidden="true" />
                        <span>Send Message</span>
                      </span>
                    )}
                  </button>
                </form>
              )}
            </div>

            {/* FAQ Section */}
            <div>
              <h2 className="text-2xl font-bold text-foreground mb-6">
                Frequently Asked Questions
              </h2>
              <div className="space-y-4">
                {faqs.map((faq, idx) => (
                  <AccordionItem key={faq.question} faq={faq} idx={idx} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="pb-16" />
    </div>
  );
};

export default Contact;