import { motion } from 'motion/react';
import { GraduationCap, CalendarCheck, Award } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui';
import { Reveal, SectionHeading, StaggerGroup, fadeInUp } from '@/components/marketing/Reveal';

interface TeamMember {
  id: string;
  name: string;
  specialty: string;
  bio: string;
  photo: string;
  credentials: string[];
  years: number;
}

const TEAM: TeamMember[] = [
  {
    id: 'valeria',
    name: 'Dra. Valeria Ríos',
    specialty: 'Ortodoncia y Estética dental',
    bio: 'Especialista en ortodoncia invisible y diseño de sonrisa. Cree firmemente que una sonrisa bien planificada mejora la salud y la confianza de las personas.',
    photo: '/images/team-1.jpg',
    credentials: ['Ortodoncia y Ortopedia Maxilar', 'Invisalign Provider', '12 años de experiencia'],
    years: 12,
  },
  {
    id: 'andres',
    name: 'Dr. Andrés Márquez',
    specialty: 'Implantología y Cirugía oral',
    bio: 'Miembro de la Asociación Mexicana de Implantología. Enfocado en cirugía mínimamente invasiva y rehabilitación de casos complejos.',
    photo: '/images/team-2.jpg',
    credentials: ['Maestría en Implantología', 'Cirugía oral avanzada', '10 años de experiencia'],
    years: 10,
  },
  {
    id: 'camila',
    name: 'Dra. Camila Ortega',
    specialty: 'Odontopediatría',
    bio: 'Acompaña a los más pequeños con técnicas de manejo conductual amables. Su objetivo es que cada niño asocie al dentista con algo positivo.',
    photo: '/images/team-3.jpg',
    credentials: ['Especialidad en Odontopediatría', 'Manejo conductual infantil', '8 años de experiencia'],
    years: 8,
  },
];

const VALUES = [
  {
    icon: GraduationCap,
    title: 'Formación continua',
    description: 'Cada especialista dedica más de 60 horas al año a actualización clínica y nuevas técnicas.',
  },
  {
    icon: Award,
    title: 'Certificaciones vigentes',
    description: 'Todos nuestros profesionales cuentan con cédula profesional y certificación de especialidad.',
  },
] as const;

export default function TeamPage() {
  return (
    <>
      <section className="border-b border-slate-100 bg-gradient-to-b from-brand-50/70 to-white pt-14 pb-16 sm:pt-20 sm:pb-20">
        <div className="container-page">
          <SectionHeading
            eyebrow="Nuestro equipo"
            title={
              <>
                Especialistas que <span className="text-gradient">escuchan</span> antes de tratar
              </>
            }
            description="Un equipo multidisciplinario que combina experiencia clínica, tecnología y calidez humana."
          />
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="container-page space-y-8">
          {TEAM.map((member, index) => (
            <Reveal key={member.id} delay={0.05 * index}>
              <article
                className={`group grid overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-soft transition-shadow hover:shadow-lift md:grid-cols-[minmax(0,20rem)_1fr] ${
                  index % 2 === 1 ? 'md:[&>figure]:order-2' : ''
                }`}
              >
                <figure className="relative aspect-[4/5] overflow-hidden bg-slate-100 md:aspect-auto">
                  <img
                    src={member.photo}
                    alt={`Retrato de ${member.name}`}
                    className="size-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    loading="lazy"
                  />
                  <figcaption className="absolute bottom-3 left-3 rounded-full bg-white/90 px-3 py-1 text-xs font-medium text-slate-700 backdrop-blur">
                    {member.years} años de experiencia
                  </figcaption>
                </figure>

                <div className="flex flex-col justify-center p-6 sm:p-9">
                  <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
                    {member.specialty}
                  </p>
                  <h2 className="mt-2 font-display text-2xl font-semibold text-slate-900 sm:text-3xl">
                    {member.name}
                  </h2>
                  <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600">{member.bio}</p>

                  <ul className="mt-5 flex flex-wrap gap-2">
                    {member.credentials.map((credential) => (
                      <li
                        key={credential}
                        className="rounded-full bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 ring-1 ring-inset ring-slate-200"
                      >
                        {credential}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6">
                    <Link to="/agendar">
                      <Button size="sm" variant="secondary">
                        <CalendarCheck className="size-4" />
                        Agendar con {member.name.split(' ')[1]}
                      </Button>
                    </Link>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="border-t border-slate-100 bg-slate-50/60 py-16 sm:py-20">
        <div className="container-page">
          <StaggerGroup className="grid gap-5 md:grid-cols-2">
            {VALUES.map(({ icon: Icon, title, description }) => (
              <motion.div
                key={title}
                variants={fadeInUp}
                className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-soft"
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-aqua-50 text-aqua-600 ring-1 ring-inset ring-aqua-100">
                  <Icon className="size-5" />
                </span>
                <div>
                  <h3 className="font-display text-base font-semibold text-slate-900">{title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{description}</p>
                </div>
              </motion.div>
            ))}
          </StaggerGroup>
        </div>
      </section>
    </>
  );
}
