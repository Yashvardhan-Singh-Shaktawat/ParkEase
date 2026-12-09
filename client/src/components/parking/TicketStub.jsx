import React, { useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { toPng } from 'html-to-image';
import { format } from 'date-fns';
import { DownloadSimple } from '@phosphor-icons/react';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

export function TicketStub({ booking, showDownload = true }) {
  const cardRef = useRef(null);

  if (!booking) return null;

  const handleDownload = async () => {
    if (!cardRef.current) return;
    try {
      const dataUrl = await toPng(cardRef.current, {
        backgroundColor: '#FBF6DF',
        pixelRatio: 2,
      });
      const link = document.createElement('a');
      link.download = `${booking.bookingId}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Could not export ticket PNG', err);
    }
  };

  const startDt = new Date(booking.start);
  const endDt = new Date(booking.end);

  return (
    <div>
      <div
        ref={cardRef}
        className="ticket-notch overflow-hidden rounded-sm border-2 border-moss bg-vanilla shadow-hard"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-moss bg-jonquil px-6 py-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-ink/80">
              ParkEase Entry Pass
            </p>
            <p className="font-mono text-xl font-medium text-ink">{booking.bookingId}</p>
          </div>
          <Badge tone={booking.status || 'upcoming'}>{booking.status || 'upcoming'}</Badge>
        </div>

        <div className="grid gap-6 p-6 sm:grid-cols-[1fr_auto]">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="col-span-2">
              <span className="block font-mono text-[11px] uppercase tracking-wider text-moss/70">
                Facility
              </span>
              <span className="font-display text-xl font-bold text-moss">
                {booking.facilityName}
              </span>
            </div>

            <div>
              <span className="block font-mono text-[11px] uppercase tracking-wider text-moss/70">
                Level & Slot
              </span>
              <span className="font-mono text-base font-medium text-moss">
                {booking.level} · {booking.slotId}
              </span>
            </div>

            <div>
              <span className="block font-mono text-[11px] uppercase tracking-wider text-moss/70">
                Vehicle
              </span>
              <span className="font-mono text-base font-medium uppercase text-moss">
                {booking.vehicle?.number} ({booking.vehicle?.type})
              </span>
            </div>

            <div>
              <span className="block font-mono text-[11px] uppercase tracking-wider text-moss/70">
                Arrival Window
              </span>
              <span className="font-medium text-moss">
                {format(startDt, 'dd MMM, HH:mm')} – {format(endDt, 'HH:mm')}
              </span>
            </div>

            <div>
              <span className="block font-mono text-[11px] uppercase tracking-wider text-moss/70">
                Grace & Total
              </span>
              <span className="font-mono text-base font-medium text-moss">
                +{booking.graceMinutes || 15}m · Rs {booking.charge?.total}
              </span>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center rounded-sm border-2 border-moss bg-paper p-3">
            <QRCodeSVG
              value={JSON.stringify({
                id: booking.bookingId,
                lot: booking.facilityName,
                slot: booking.slotId,
                veh: booking.vehicle?.number,
              })}
              size={104}
              bgColor="#FBF6DF"
              fgColor="#254E06"
            />
            <span className="mt-2 font-mono text-[10px] uppercase tracking-widest text-moss/80">
              Scan at Gate
            </span>
          </div>
        </div>
      </div>

      {showDownload && (
        <div className="mt-4 flex justify-end">
          <Button variant="secondary" size="sm" onClick={handleDownload}>
            <DownloadSimple size={16} weight="bold" />
            Download ticket PNG
          </Button>
        </div>
      )}
    </div>
  );
}

