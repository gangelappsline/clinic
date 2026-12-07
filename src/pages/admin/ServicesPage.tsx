import { useMemo, useState } from 'react';
import {
  Clock,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Stethoscope,
  Trash2,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Badge, Button, Card, EmptyState, Input, Modal, Skeleton } from '@/components/ui';
import { IconByName } from '@/components/marketing/IconByName';
import { ServiceFormModal } from '@/features/services/components/ServiceFormModal';
import { useDeleteService, useServices, useUpdateService } from '@/features/services/api/useServices';
import { formatCurrency } from '@/lib/formatters';
import { cn } from '@/lib/cn';
import type { Service } from '@/types/database';

export default function ServicesPage() {
  const { data: services, isLoading, isError, error } = useServices();
  const deleteService = useDeleteService();
  const updateService = useUpdateService();

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Service | null>(null);
  const [toDelete, setToDelete] = useState<Service | null>(null);
  const [menuFor, setMenuFor] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return (services ?? []).filter((service) => {
      if (filter === 'active' && !service.is_active) return false;
      if (filter === 'inactive' && service.is_active) return false;
      if (!term) return true;
      return (
        service.name.toLowerCase().includes(term) ||
        (service.description ?? '').toLowerCase().includes(term)
      );
    });
  }, [services, query, filter]);

  const stats = useMemo(
    () => ({
      total: services?.length ?? 0,
      active: services?.filter((service) => service.is_active).length ?? 0,
      averagePrice:
        (services ?? []).reduce((sum, service) => sum + service.price, 0) / (services?.length || 1),
    }),
    [services],
  );

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (service: Service) => {
    setEditing(service);
    setFormOpen(true);
    setMenuFor(null);
  };

  return (
    <div className="space-y-4">
      {/* Encabezado */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-xl font-semibold text-slate-900">Catálogo de servicios</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            {stats.active} activos de {stats.total} · precio promedio {formatCurrency(stats.averagePrice)}
          </p>
        </div>
        <Button onClick={openCreate} size="sm">
          <Plus className="size-4" />
          Nuevo servicio
        </Button>
      </div>

      {/* Filtros */}
      <Card>
        <div className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center">
          <div className="flex-1">
            <Input
              placeholder="Buscar por nombre o descripción…"
              leadingIcon={<Search className="size-4" />}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label="Buscar servicios"
            />
          </div>
          <div className="flex rounded-lg border border-slate-200 p-0.5">
            {(
              [
                { id: 'all', label: 'Todos' },
                { id: 'active', label: 'Activos' },
                { id: 'inactive', label: 'Inactivos' },
              ] as const
            ).map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => setFilter(option.id)}
                className={cn(
                  'rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
                  filter === option.id
                    ? 'bg-brand-600 text-white'
                    : 'text-slate-600 hover:bg-slate-50',
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Tabla */}
      <Card className="overflow-hidden">
        {isLoading ? (
          <div className="space-y-3 p-4">
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton key={index} className="h-14 w-full" />
            ))}
          </div>
        ) : isError ? (
          <p className="p-6 text-sm text-rose-600">
            Error al cargar servicios: {error instanceof Error ? error.message : 'desconocido'}
          </p>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<Stethoscope className="size-6" />}
            title="Sin servicios"
            description={
              query || filter !== 'all'
                ? 'Ningún servicio coincide con tu búsqueda.'
                : 'Crea tu primer tratamiento para empezar a recibir citas.'
            }
            action={
              <Button size="sm" onClick={openCreate}>
                <Plus className="size-4" />
                Nuevo servicio
              </Button>
            }
          />
        ) : (
          <>
            {/* Vista tabla (desktop) */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-100 bg-slate-50/60 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">Servicio</th>
                    <th className="px-4 py-3 font-medium">Duración</th>
                    <th className="px-4 py-3 font-medium">Precio</th>
                    <th className="px-4 py-3 font-medium">Estado</th>
                    <th className="px-4 py-3 text-right font-medium">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((service) => (
                    <tr key={service.id} className="group transition-colors hover:bg-slate-50/60">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-600">
                            <IconByName name={service.icon} className="size-4" />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-medium text-slate-900">{service.name}</p>
                            <p className="truncate text-xs text-slate-500">
                              {service.description ?? 'Sin descripción'}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="size-3.5 text-slate-400" />
                          {service.duration_minutes} min
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-800">
                        {formatCurrency(service.price)}
                      </td>
                      <td className="px-4 py-3">
                        <Badge tone={service.is_active ? 'success' : 'neutral'} dot>
                          {service.is_active ? 'Activo' : 'Inactivo'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEdit(service)}
                            aria-label={`Editar ${service.name}`}
                          >
                            <Pencil className="size-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setToDelete(service)}
                            aria-label={`Eliminar ${service.name}`}
                            className="text-slate-400 hover:text-rose-600"
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Vista tarjetas (móvil) */}
            <ul className="divide-y divide-slate-100 md:hidden">
              {filtered.map((service) => (
                <li key={service.id} className="relative p-4">
                  <div className="flex items-start gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
                      <IconByName name={service.icon} className="size-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-slate-900">{service.name}</p>
                      <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">
                        {service.description ?? 'Sin descripción'}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-semibold text-slate-700">
                          {formatCurrency(service.price)}
                        </span>
                        <span className="text-slate-400">·</span>
                        <span className="text-slate-500">{service.duration_minutes} min</span>
                        <Badge tone={service.is_active ? 'success' : 'neutral'}>
                          {service.is_active ? 'Activo' : 'Inactivo'}
                        </Badge>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setMenuFor(menuFor === service.id ? null : service.id)}
                      className="grid size-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-100"
                      aria-label="Opciones"
                    >
                      <MoreHorizontal className="size-4" />
                    </button>
                  </div>

                  <AnimatePresence>
                    {menuFor === service.id && (
                      <motion.div
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        className="mt-2 flex gap-2 pl-13"
                      >
                        <Button size="sm" variant="outline" onClick={() => openEdit(service)}>
                          <Pencil className="size-3.5" />
                          Editar
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-rose-600"
                          onClick={() => setToDelete(service)}
                        >
                          <Trash2 className="size-3.5" />
                          Eliminar
                        </Button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              ))}
            </ul>
          </>
        )}
      </Card>

      <p className="px-1 text-xs text-slate-400">
        Tip: desactiva un servicio en lugar de borrarlo si aún tiene citas históricas asociadas.
      </p>

      <ServiceFormModal open={formOpen} onClose={() => setFormOpen(false)} service={editing} />

      {/* Confirmación de borrado */}
      <Modal
        open={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        title="Eliminar servicio"
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setToDelete(null)}>
              Cancelar
            </Button>
            <Button
              variant="danger"
              isLoading={deleteService.isPending}
              onClick={() => {
                if (!toDelete) return;
                deleteService.mutate(toDelete.id, { onSuccess: () => setToDelete(null) });
              }}
            >
              <Trash2 className="size-4" />
              Eliminar
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-600">
          ¿Seguro que quieres eliminar <strong className="text-slate-900">{toDelete?.name}</strong>?
          Las citas históricas conservarán el registro pero perderán la referencia al servicio.
        </p>
        {toDelete?.is_active && (
          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <p className="text-xs text-slate-600">
              ¿Solo quieres dejar de ofrecerlo? Desactívalo y conserva todo el historial.
            </p>
            <Button
              size="sm"
              variant="outline"
              className="mt-2.5 bg-white"
              isLoading={updateService.isPending}
              onClick={() => {
                updateService.mutate(
                  { id: toDelete.id, input: { is_active: false } },
                  { onSuccess: () => setToDelete(null) },
                );
              }}
            >
              Desactivar en su lugar
            </Button>
          </div>
        )}
      </Modal>
    </div>
  );
}
