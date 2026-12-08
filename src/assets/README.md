# assets

Imágenes **procesadas por Vite** (importables, con hash en el nombre):

```tsx
import heroImage from '@/assets/hero.jpg';
<img src={heroImage} alt="…" />
```

Las fotografías usadas por el sitio público (hero, equipo, interiores) viven en
[`public/images/`](../../public/images) para poder referenciarlas con rutas absolutas
(`/images/hero-clinic.jpg`), lo que facilita reemplazarlas sin recompilar imports.
