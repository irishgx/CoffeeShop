
// src/components/events/api.ts

export interface FormData {
  name: string;
  email: string;
  phone: string;
  eventType: string;
  eventDate: string;
  guestCount: string;
  location: string;
  message: string;
}

const simulateDelay = (ms: number) => new Promise(res => setTimeout(res, ms));

export const submitQuoteRequest = async (formData: FormData): Promise<{ success: true }> => {
  await simulateDelay(1500);
  console.log('Form submitted:', formData);
  // In a real app, you would send this data to a server.
  return { success: true };
};
