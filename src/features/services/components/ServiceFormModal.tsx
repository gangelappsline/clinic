import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Save } from 'lucide-react';
import { Button, Field, Input, Modal, Textarea } from '@/components/ui';
import {
  serviceFormSchema,
  type ServiceFormInput,
  type ServiceFormValues,
} from '@/features/services/types';
import { useCreateService, useUpdateService } from '@/features/services/api/useServices';
import type { Service } from '@/types/database';

/** Modal de alta/edición de servicios. Un solo formulario para ambos modos. */
export function ServiceFormModal({
  open,
  onClose,
  service,
}: {
  open: boolean;
  onClose: () => void;
  service?: Service | null;
}) {
  const isEditing = Boolean(service);
  const createService = useCreateService();
  const updateService = useUpdateService();
  const mutation = isEditing ? updateService : createService;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ServiceFormInput, unknown, ServiceFormValues>({
    resolver: zodResolver(serviceFormSchema),
    defaultValues: {
      name: '',
      description: '',
      duration_minutes: 45,
      price: 0,
      is_active: true,
      icon: '',
      sort_order: 0,
    },
  });

  useEffect(() => {
    if (!open) return;
    reset(
      service
        ? {
            name: service.name,
            description: service.description ?? '',
            duration_minutes: service.duration_minutes,
            price: service.price,
            is_active: service.is_active,
            icon: service.icon ?? '',
            sort_order: service.sort_order,
          }
        : {
            name: '',
            description: '',
            duration_minutes: 45,
            price: 0,
            is_active: true,
            icon: '',
            sort_order: 0,
          },
    );
  }, [open, service, reset]);

  const onSubmit = handleSubmit(async (values) => {
    const payload = {
      name: values.name,
      description: values.description || null,
      duration_minutes: values.duration_minutes,
      price: values.price,
      is_active: values.is_active,
      icon: values.icon || null,
      sort_order: values.sort_order,
      image_url: service?.image_url ?? null,
      slug: service?.slug ?? null,
    };

    if (service) {
      await updateService.mutateAsync({ id: service.id, input: payload });
    } else {
      await createService.mutateAsync(payload);
    }
    onClose();
  });

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? 'Editar servicio' : 'Nuevo servicio'}
      description={
        isEditing
          ? 'Los cambios se reflejan de inmediato en el sitio público.'
          : 'Agrega un tratamiento al catálogo de la clínica.'
      }
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={mutation.isPending}>
            Cancelar
          </Button>
          <Button type="submit" form="service-form" isLoading={mutation.isPending}>
            <Save className="size-4" />
            {isEditing ? 'Guardar cambios' : 'Crear servicio'}
          </Button>
        </>
      }
    >
      <form id="service-form" onSubmit={onSubmit} className="space-y-4" noValidate>
        <Field label="Nombre del tratamiento" htmlFor="name" required error={errors.name?.message}>
          <Input
            id="name"
            placeholder="Ej. Limpieza dental"
            invalid={Boolean(errors.name)}
            {...register('name')}
          />
        </Field>

        <Field
          label="Descripción"
          htmlFor="description"
          error={errors.description?.message}
          hint="Se muestra en la tarjeta del servicio en el sitio público."
        >
          <Textarea
            id="description"
            rows={3}
            placeholder="Describe brevemente el tratamiento…"
            invalid={Boolean(errors.description)}
            {...register('description')}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Duración (minutos)"
            htmlFor="duration_minutes"
            required
            error={errors.duration_minutes?.message}
          >
            <Input
              id="duration_minutes"
              type="number"
              min={5}
              step={5}
              invalid={Boolean(errors.duration_minutes)}
              {...register('duration_minutes')}
            />
          </Field>
          <Field label="Precio (MXN)" htmlFor="price" required error={errors.price?.message}>
            <Input
              id="price"
              type="number"
              min={0}
              step={50}
              invalid={Boolean(errors.price)}
              {...register('price')}
            />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Icono"
            htmlFor="icon"
            hint="Nombre de icono Lucide (Sparkles, Bone, Sun…)."
            error={errors.icon?.message}
          >
            <Input id="icon" placeholder="Sparkles" {...register('icon')} />
          </Field>
          <Field label="Orden" htmlFor="sort_order" hint="Menor número aparece primero.">
            <Input id="sort_order" type="number" min={0} {...register('sort_order')} />
          </Field>
        </div>

        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5">
          <input
            type="checkbox"
            className="mt-0.5 size-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
            {...register('is_active')}
          />
          <span>
            <span className="block text-sm font-medium text-slate-800">Servicio activo</span>
            <span className="block text-xs text-slate-500">
              Si se desactiva, deja de mostrarse en el sitio público y al agendar.
            </span>
          </span>
        </label>

        {mutation.isError && (
          <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {mutation.error instanceof Error ? mutation.error.message : 'No se pudo guardar.'}
          </p>
        )}
      </form>
    </Modal>
  );
}
