import { motion } from "framer-motion";
import { Quote } from "lucide-react";

const testimonials = [
  {
    quote:
      "Wanderwoof has saved our practice countless hours. The compliance review catches things we'd miss, and our clients love the smooth process.",
    author: "Dr. Sarah Mitchell, DVM",
    practice: "Mountain View Animal Hospital",
    location: "Denver, CO",
  },
  {
    quote:
      "We used to dread international travel cases. Now we confidently refer to Dr. Edler knowing our clients are in expert hands.",
    author: "Dr. James Park, DVM",
    practice: "Coastal Pet Clinic",
    location: "San Diego, CA",
  },
  {
    quote:
      "The DVM-to-DVM communication is invaluable. When we had a complex Japan case, Dr. Edler walked us through every step.",
    author: "Dr. Emily Rodriguez, DVM",
    practice: "Heartland Veterinary Center",
    location: "Austin, TX",
  },
];

const TestimonialsSection = () => {
  return (
    <section className="py-20">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Why DVMs Refer to a Fellow DVM
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Veterinarians trust Dr. Edler because she speaks their language—and understands the clinical details that matter.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="bg-card rounded-2xl p-8 shadow-card relative"
            >
              <Quote className="w-10 h-10 text-primary/20 absolute top-6 right-6" />
              <p className="text-muted-foreground mb-6 relative z-10 leading-relaxed">
                "{testimonial.quote}"
              </p>
              <div>
                <p className="font-semibold text-foreground">
                  {testimonial.author}
                </p>
                <p className="text-sm text-muted-foreground">
                  {testimonial.practice}
                </p>
                <p className="text-sm text-accent">{testimonial.location}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
