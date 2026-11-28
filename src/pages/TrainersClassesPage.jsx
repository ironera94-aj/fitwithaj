import { useMemo, useState } from 'react';
import {
  Dumbbell,
  Phone,
  Clock,
  Calendar,
  UserPlus,
  UserMinus,
  Award,
} from 'lucide-react';
import { useGym } from '../context/GymContext';
import { useToast } from '../context/ToastContext';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Avatar } from '../components/ui/Avatar';
import { Modal } from '../components/ui/Modal';
import { EmptyState } from '../components/ui/EmptyState';
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton';

const CATEGORY_TONES = {
  Yoga: 'emerald',
  Zumba: 'orange',
  Strength: 'lime',
  Cardio: 'neutral',
};

export function TrainersClassesPage() {
  const {
    trainers,
    classes,
    members,
    isLoading,
    bookClass,
    cancelClassBooking,
  } = useGym();
  const { showToast } = useToast();

  const [categoryFilter, setCategoryFilter] = useState('All');
  const [activeClassId, setActiveClassId] = useState(null);
  const [selectedMemberId, setSelectedMemberId] = useState('');

  const trainerMap = useMemo(() => {
    const map = {};
    trainers.forEach((t) => {
      map[t.id] = t;
    });
    return map;
  }, [trainers]);

  const memberMap = useMemo(() => {
    const map = {};
    members.forEach((m) => {
      map[m.id] = m;
    });
    return map;
  }, [members]);

  const filteredClasses = useMemo(() => {
    if (categoryFilter === 'All') return classes;
    return classes.filter((c) => c.category === categoryFilter);
  }, [classes, categoryFilter]);

  const activeClass = useMemo(
    () => classes.find((c) => c.id === activeClassId) || null,
    [classes, activeClassId]
  );

  if (isLoading) return <LoadingSkeleton rows={5} />;

  const availableMembersForBooking = activeClass
    ? members.filter((m) => !activeClass.bookedMemberIds.includes(m.id))
    : [];

  const handleOpenBookingModal = (cls) => {
    setActiveClassId(cls.id);
    const firstAvailable = members.find(
      (m) => !cls.bookedMemberIds.includes(m.id)
    );
    setSelectedMemberId(firstAvailable?.id || '');
  };

  const handleBookMember = (e) => {
    e.preventDefault();
    if (!activeClass || !selectedMemberId) return;

    const result = bookClass(activeClass.id, selectedMemberId);
    if (!result.ok) {
      showToast(result.error, 'error');
      return;
    }
    const memberName = memberMap[selectedMemberId]?.name || 'Member';
    showToast(`Booked ${memberName} into ${activeClass.title}.`);

    const nextAvailable = members.find(
      (m) =>
        m.id !== selectedMemberId &&
        !activeClass.bookedMemberIds.includes(m.id)
    );
    setSelectedMemberId(nextAvailable?.id || '');
  };

  const handleCancelBooking = (classId, memberId) => {
    cancelClassBooking(classId, memberId);
    const memberName = memberMap[memberId]?.name || 'Member';
    showToast(`Removed ${memberName} from class.`, 'info');
  };

  return (
    <div className="space-y-8">
      {/* Trainers Section */}
      <section className="space-y-4">
        <PageHeader
          title="Trainers"
          subtitle="Certified coaches leading strength, conditioning, yoga, and group fitness."
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {trainers.map((trainer, idx) => (
            <Card key={trainer.id} className="p-5" animate delay={idx * 0.05}>
              <div className="flex items-start justify-between gap-2">
                <Avatar name={trainer.name} size="lg" tone="lime" />
                <Badge tone="neutral">
                  <Award className="h-3.5 w-3.5 text-lime-600 dark:text-[#C6FF3D]" strokeWidth={1.5} />
                  {trainer.experience}
                </Badge>
              </div>
              <h3 className="font-heading mt-3.5 text-base font-semibold text-slate-900 dark:text-white">
                {trainer.name}
              </h3>
              <p className="text-xs font-semibold text-lime-700 dark:text-[#C6FF3D]">
                {trainer.specialization}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {trainer.bio}
              </p>
              <div className="mt-4 flex items-center gap-1.5 border-t border-slate-200/70 pt-3 text-xs tabular-nums text-slate-500 dark:border-white/[0.08] dark:text-slate-400">
                <Phone className="h-3.5 w-3.5" strokeWidth={1.5} />
                {trainer.phone}
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Weekly Class Schedule */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-heading text-xl font-semibold text-slate-900 dark:text-white">
              Weekly Class Schedule
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Manage group class bookings and prevent overbooking beyond capacity.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {['All', 'Yoga', 'Zumba', 'Strength', 'Cardio'].map((cat) => (
              <Button
                key={cat}
                size="sm"
                variant={categoryFilter === cat ? 'primary' : 'secondary'}
                onClick={() => setCategoryFilter(cat)}
              >
                {cat}
              </Button>
            ))}
          </div>
        </div>

        {filteredClasses.length === 0 ? (
          <EmptyState
            icon={Dumbbell}
            title="No classes in this category"
            description="Try selecting another class category filter."
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredClasses.map((cls, idx) => {
              const trainer = trainerMap[cls.trainerId];
              const bookedCount = cls.bookedMemberIds.length;
              const spotsLeft = Math.max(0, cls.capacity - bookedCount);
              const isFull = spotsLeft === 0;
              const fillPercent = Math.min(
                100,
                Math.round((bookedCount / cls.capacity) * 100)
              );

              return (
                <Card
                  key={cls.id}
                  animate
                  delay={idx * 0.04}
                  className="flex flex-col justify-between p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <Badge tone={CATEGORY_TONES[cls.category] || 'lime'}>
                        {cls.category}
                      </Badge>
                      <Badge tone={isFull ? 'rose' : 'emerald'} dot>
                        {isFull ? 'Full' : `${spotsLeft} spots left`}
                      </Badge>
                    </div>

                    <h3 className="font-heading mt-3.5 text-base font-semibold text-slate-900 dark:text-white">
                      {cls.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      Coach: {trainer?.name || 'TBA'}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-600 dark:text-slate-300">
                      <span className="inline-flex items-center gap-1">
                        <Calendar
                          className="h-3.5 w-3.5 text-lime-600 dark:text-[#C6FF3D]"
                          strokeWidth={1.5}
                        />
                        {cls.dayOfWeek}
                      </span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock
                          className="h-3.5 w-3.5 text-lime-600 dark:text-[#C6FF3D]"
                          strokeWidth={1.5}
                        />
                        {cls.time} ({cls.durationMinutes}m)
                      </span>
                    </div>

                    <div className="mt-4">
                      <div className="mb-1.5 flex justify-between text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400">
                        <span>Capacity</span>
                        <span>
                          {bookedCount} / {cls.capacity} booked
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                        <div
                          className={`h-full rounded-full transition-all ${
                            isFull ? 'bg-rose-500' : 'bg-[#C6FF3D]'
                          }`}
                          style={{ width: `${fillPercent}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleOpenBookingModal(cls)}
                    className="mt-5 w-full"
                  >
                    <UserPlus className="h-3.5 w-3.5" strokeWidth={1.5} />
                    Manage Bookings
                  </Button>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      {/* Class Bookings Modal */}
      <Modal
        isOpen={Boolean(activeClass)}
        onClose={() => setActiveClassId(null)}
        title={activeClass ? activeClass.title : 'Class Bookings'}
        subtitle={
          activeClass
            ? `${activeClass.dayOfWeek} at ${activeClass.time} · ${activeClass.bookedMemberIds.length}/${activeClass.capacity} booked`
            : ''
        }
      >
        {activeClass && (
          <div className="space-y-5">
            {activeClass.bookedMemberIds.length >= activeClass.capacity ? (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-700 dark:text-rose-300">
                This class is at full capacity ({activeClass.capacity}/
                {activeClass.capacity}). Cancel an existing booking to free up a
                spot.
              </div>
            ) : (
              <form onSubmit={handleBookMember} className="flex gap-2">
                <select
                  value={selectedMemberId}
                  onChange={(e) => setSelectedMemberId(e.target.value)}
                  className="flex-1 rounded-xl border border-slate-200 bg-white/80 px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#C6FF3D] dark:border-white/15 dark:bg-[#16161F] dark:text-white"
                >
                  {availableMembersForBooking.length === 0 ? (
                    <option value="">All members already booked</option>
                  ) : (
                    availableMembersForBooking.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} ({m.memberCode})
                      </option>
                    ))
                  )}
                </select>
                <Button type="submit" disabled={!selectedMemberId}>
                  Book
                </Button>
              </form>
            )}

            <div>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Booked Members ({activeClass.bookedMemberIds.length})
              </h4>
              {activeClass.bookedMemberIds.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  No members booked yet.
                </p>
              ) : (
                <div className="max-h-64 divide-y divide-slate-200/70 overflow-y-auto rounded-xl border border-slate-200/80 dark:divide-white/[0.06] dark:border-white/10">
                  {activeClass.bookedMemberIds.map((mid) => {
                    const member = memberMap[mid];
                    if (!member) return null;
                    return (
                      <div
                        key={mid}
                        className="flex items-center justify-between px-4 py-2.5 text-sm"
                      >
                        <div className="flex items-center gap-2.5">
                          <Avatar name={member.name} size="sm" />
                          <div>
                            <p className="font-medium text-slate-900 dark:text-white">
                              {member.name}
                            </p>
                            <p className="text-xs text-slate-500 tabular-nums">
                              {member.memberCode}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            handleCancelBooking(activeClass.id, mid)
                          }
                          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-rose-500 hover:bg-rose-500/15"
                        >
                          <UserMinus className="h-3.5 w-3.5" strokeWidth={1.5} />
                          Remove
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
