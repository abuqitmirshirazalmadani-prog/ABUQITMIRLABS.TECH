import React, { forwardRef, useState } from "react";
import { motion, Variants } from "motion/react";
import { cn } from "../../lib/utils";

interface AnimatedTextProps extends React.HTMLAttributes<HTMLDivElement> {
  text: string;
  gradientColors?: string;
  gradientAnimationDuration?: number;
  hoverEffect?: boolean;
  className?: string;
  textClassName?: string;
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'span' | 'div';
}

const AnimatedShinyText = forwardRef<HTMLDivElement, AnimatedTextProps>(
  (
    {
      text,
      gradientColors = "linear-gradient(90deg, #d3c8b8, #ff5b36, #d3c8b8)",
      gradientAnimationDuration = 1.5,
      hoverEffect = true,
      className,
      textClassName,
      as = 'h2',
      ...props
    },
    ref
  ) => {
    const [isHovered, setIsHovered] = useState(false);

    const textVariants: Variants = {
      initial: {
        backgroundPosition: "0 0",
      },
      animate: {
        backgroundPosition: "100% 0",
        transition: {
          duration: gradientAnimationDuration,
          repeat: Infinity,
          repeatType: "reverse" as const,
        },
      },
    };

    const MotionComponent = (motion as any)[as] || motion.h2;

    return (
      <div
        ref={ref}
        className={cn("flex justify-start items-center", className)}
        {...props}
      >
        <MotionComponent
          className={cn(
            "leading-tight font-bold uppercase",
            !textClassName && "text-[2.5rem] sm:text-[3.5rem] md:text-[4rem] lg:text-[5rem] xl:text-[6rem]",
            textClassName
          )}
          style={{
            background: gradientColors,
            backgroundSize: "200% auto",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            textShadow: isHovered ? "0 0 15px rgba(255,91,54,0.3)" : "none",
          }}
          variants={textVariants}
          initial="initial"
          animate="animate"
          onHoverStart={() => hoverEffect && setIsHovered(true)}
          onHoverEnd={() => hoverEffect && setIsHovered(false)}
        >
          {text}
        </MotionComponent>
      </div>
    );
  }
);

AnimatedShinyText.displayName = "AnimatedShinyText";

export { AnimatedShinyText };
