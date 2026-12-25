import React from 'react';
import { Container } from '../common/Container';
import { ButtonLink } from '../common/ButtonLink';
import { Download, ArrowRight, ArrowUpRight, Mail } from 'lucide-react';
import { FaGithub, FaLinkedin } from 'react-icons/fa';
import Image from 'next/image';
import { HeroBackground } from './HeroBackground';
import { ScrollParallax } from '../common/ScrollFx';
import { RESUME_URL } from '@/data/navigation';
import { skillIcons } from '@/data/skillIcons';

const socials = [
  { href: 'https://github.com/farhan-sadik247', label: 'Md. Farhan Sadik on GitHub', icon: <FaGithub size={22} /> },
  { href: 'https://www.linkedin.com/in/farhan-sadik247/', label: 'Md. Farhan Sadik on LinkedIn', icon: <FaLinkedin size={22} /> },
  { href: 'mailto:md.farhan.sadik.578@gmail.com', label: 'Email Md. Farhan Sadik', icon: <Mail size={22} /> },
];

/** Skills that float in the background as stars. Phones show only the first 4. */
const starSkills = ['React', 'Python', 'Angular', 'AWS', 'Next.js', 'Firebase', 'TypeScript', 'Docker'];
const starIcons = starSkills.map((skill) => {
  const Icon = skillIcons[skill];
  return <Icon key={skill} />;
});

/** Inline link in the intro: accent underline that fills in on hover, small arrow nudges out. */
function HeroLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="group/link font-medium text-text-primary rounded-sm bg-linear-to-r from-primary/25 to-primary/25 bg-no-repeat bg-size-[100%_2px] bg-bottom hover:bg-size-[100%_100%] hover:text-text-primary transition-[background-size] duration-300 motion-reduce:transition-none"
    >
      {children}
      <ArrowUpRight
        aria-hidden="true"
        size={14}
        className="inline-block ml-0.5 -mt-0.5 text-primary transition-transform duration-200 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5"
      />
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

export function HeroSection() {
  return (
    <section id="home" className="relative min-h-screen flex flex-col pt-28 pb-12 overflow-hidden">
      <HeroBackground icons={starIcons} />

      <Container className="relative z-10 my-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          
          {/* Left Content: no entrance animation. This text is the Largest Contentful
              Paint element, so it must be visible as soon as the HTML arrives. */}
          <ScrollParallax distance={-90} fadeTo={0.15}>
          <div data-star-quiet className="flex flex-col gap-6">
            <div>
              <span className="inline-block py-1 px-3 rounded-full bg-primary/10 text-primary font-medium text-sm mb-4 border border-primary/20">
                Available for new opportunities
              </span>
              {/* Sizes keep the full name on one line at every width */}
              <h1 className="font-bold tracking-tight text-text-primary">
                <span className="mb-1 block text-2xl font-semibold tracking-normal text-text-secondary md:text-3xl">
                  Hi, I&apos;m
                </span>{' '}
                <span className="block text-[clamp(2rem,10.5vw,3rem)] leading-[1.1] text-primary sm:text-6xl md:text-7xl lg:text-5xl xl:text-[4.25rem]">
                  Md. Farhan Sadik
                </span>
              </h1>
            </div>
            
            <div>
              <h2 className="text-2xl md:text-3xl font-semibold text-text-primary">
                Software Engineer
              </h2>
            </div>

            <div>
              <p className="text-lg text-text-secondary max-w-xl leading-relaxed">
                I build healthcare web applications at Neeramoy Digital Services, working across the stack with
                Angular, React, Next.js, Python, Firebase and AWS. Outside work I build things I&apos;m curious about,
                like an <HeroLink href="https://shoe-bay247.vercel.app/">AI shopping assistant</HeroLink>, a{' '}
                <HeroLink href="https://codewithfarhan.vercel.app/">Python course platform that grades code</HeroLink>{' '}
                and a <HeroLink href="https://doi.org/10.48550/arXiv.2507.06530">model that turns speech into 3D sign language</HeroLink>.
              </p>
            </div>

            <div className="flex gap-3 sm:gap-4 pt-2">
              <ButtonLink
                href="#projects"
                size="lg"
                className="flex-1 sm:flex-none px-3 sm:px-6 text-sm sm:text-base"
                endIcon={<ArrowRight size={18} />}
              >
                View Projects
              </ButtonLink>
              <ButtonLink
                href={RESUME_URL}
                download
                variant="outlined"
                size="lg"
                className="flex-1 sm:flex-none px-3 sm:px-6 text-sm sm:text-base"
                startIcon={<Download size={18} />}
              >
                Download CV
              </ButtonLink>
            </div>

            <ul className="flex items-center gap-3 pt-2" aria-label="Social links">
              {socials.map(({ href, label, icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    {...(href.startsWith('http') && { target: '_blank', rel: 'noopener noreferrer' })}
                    aria-label={label}
                    className="flex items-center justify-center w-12 h-12 rounded-full border border-border bg-surface text-text-secondary hover:text-primary hover:border-primary transition-colors"
                  >
                    {icon}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          </ScrollParallax>

          {/* Right Content: CSS-only entrance so the photo never waits on JavaScript */}
          <ScrollParallax distance={60} fadeTo={0.5}>
          <div className="flex justify-center relative mt-8 lg:mt-0 animate-hero-photo">
            {/* Hairline frame with a soft teal light around it */}
            <div data-star-quiet className="w-full max-w-75 sm:max-w-87.5 h-100 sm:h-115 lg:h-125">
              <div className="relative h-full w-full overflow-hidden rounded-2xl border border-primary/30 bg-card shadow-[0_0_70px_-12px_color-mix(in_srgb,var(--primary)_38%,transparent)]">
                {/* Light Theme Image */}
                <Image 
                  src="https://res.cloudinary.com/dupf4kmfg/image/upload/v1784715354/farhan_profie_light_wgz6sd.png" 
                  alt="Md. Farhan Sadik, software engineer" 
                  fill
                  priority
                  className="object-cover block dark:hidden"
                  sizes="(max-width: 640px) 300px, 375px"
                />
                {/* Dark Theme Image */}
                <Image 
                  src="https://res.cloudinary.com/dupf4kmfg/image/upload/v1784715017/fathan_profile_inauvp.png" 
                  alt="Md. Farhan Sadik, software engineer" 
                  fill
                  priority
                  className="object-cover hidden dark:block"
                  sizes="(max-width: 640px) 300px, 375px"
                />
              </div>
            </div>
          </div>
          </ScrollParallax>

        </div>
      </Container>
    </section>
  );
}
