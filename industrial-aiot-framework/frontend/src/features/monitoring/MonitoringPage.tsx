import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  Camera,
  CheckCircle2,
  CircleHelp,
  Clock3,
  Cpu,
  Radio,
  RefreshCw,
  Wifi,
  WifiOff,
} from "lucide-react";
import { useMemo, useState } from "react";
import { snapshotUrl } from "../../shared/api/client";
import type { EndpointUpdatedAt, IndustrialEvent, MonitoringData, Observation, SourceHealth } from "../../shared/api/types";
import { eventLabel, eventSummary, eventTone, formatTime } from "../events/eventPresentation";
import { ENDPOINT_LABELS, endpointIsStale, sourceStatus } from "./monitoringStatus";
import SnapshotPreview from "./SnapshotPreview";
import SourceDetails from "./SourceDetails";
import { EventDetailsDialog } from "../events/EventDetailsDialog";

const ALERT_TYPES = new Set(["zone_intrusion", "source_offline", "overflow", "foreign_object", "water_colour_change"]);

interface MonitoringPageProps {
  data: MonitoringData;
  errors: Partial<Record<keyof MonitoringData, string>>;
  lastUpdated: number | null;
  updatedAt: EndpointUpdatedAt;
  now: number;
  refreshing: boolean;
  onRefresh: () => void;
  demoMode: boolean;
}

function MetricCard({
  title,
  value,
  detail,
  icon: Icon,
  tone,
  status,
}: {
  title: string;
  value: string;
  detail: string;
  icon: typeof Camera;
  tone: "blue" | "green" | "orange" | "violet";
  status: string;
}) {
  return (
    <article className="metric-card">
      <div className={`metric-icon ${tone}`}><Icon size={18} /></div>
      <div className="metric-copy">
        <span>{title}</span>
        <strong>{value}</strong>
        <small>{detail}</small>
      </div>
      <div className="metric-trend">{status}</div>
    </article>
  );
}

/**
 * Shows one source's latest frame or an explicit unavailable/demo placeholder.
 * Object totals are withheld when inference status is an error.
 */
function SourceCard({
  source,
  observation,
  updatedAt,
  demoMode,
  healthStale,
  observationsStale,
  now,
  selected,
  onSelect,
}: {
  source: SourceHealth;
  observation: Observation | undefined;
  updatedAt: number | null;
  demoMode: boolean;
  healthStale: boolean;
  observationsStale: boolean;
  now: number;
  selected: boolean;
  onSelect: () => void;
}) {
  const running = source.healthy && !healthStale;
  const status = sourceStatus(source, observation, healthStale, observationsStale, now, demoMode);
  const count = status.count;
  return (
    <button className={`source-card ${selected ? "selected" : ""}`} onClick={onSelect} aria-pressed={selected} aria-label={`Xem chi tiết camera ${source.source_id}`}>
      <div className="source-preview">
        <SnapshotPreview
          src={running && count !== null && updatedAt !== null && !demoMode ? snapshotUrl(source.source_id, updatedAt) : null}
          sourceId={source.source_id} placeholder={demoMode && running ? "Khung hình minh họa" : status.label}
          allowRetry={false}
        />
        <span className={`source-state ${status.tone === "success" ? "is-running" : "is-offline"}`}>
          <span className="status-dot" />
          {status.label}
        </span>
        <span className="preview-label">{source.source_id}</span>
      </div>
      <div className="source-meta">
        <div>
          <strong>{source.source_id}</strong>
          <span className="source-uri" title={source.uri}>{source.uri}</span>
        </div>
        <div className="source-meta-stats">
          <span><Activity size={13} /> {healthStale ? "—" : source.processing_fps.toFixed(1)} fps</span>
          <span><Radio size={13} /> {count === null ? "—" : `${count} đối tượng`}</span>
        </div>
      </div>
      <div className={`source-ai-status ${status.tone}`}>
        {status.label}
        {observation?.measured_at && <small>Kết quả AI: {formatTime(observation.measured_at)}</small>}
      </div>
      {running && observation?.status === "error" && (
        <div className="source-error"><AlertTriangle size={13} /> AI: {observation.error}</div>
      )}
      {source.last_error && <div className="source-error"><AlertTriangle size={13} /> {source.last_error}</div>}
    </button>
  );
}

export default function MonitoringPage({
  data,
  errors,
  lastUpdated,
  updatedAt,
  now,
  refreshing,
  onRefresh,
  demoMode,
}: MonitoringPageProps) {
  const [filter, setFilter] = useState("all");
  const [selectedSource, setSelectedSource] = useState<string | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<IndustrialEvent | null>(null);
  const sources = data.health?.sources ?? [];
  const metrics = data.metrics?.sources ?? [];
  const events = data.events ?? [];
  const errorMessages = Object.entries(errors).filter(([, message]) => message);
  const healthStale = !demoMode && endpointIsStale("health", updatedAt, errors, now);
  const observationsStale = !demoMode && endpointIsStale("observations", updatedAt, errors, now);
  const metricsStale = !demoMode && endpointIsStale("metrics", updatedAt, errors, now);
  const activeCameras = sources.filter((source) => source.healthy).length;
  const statuses = sources.map((source) => sourceStatus(
    source, data.observations?.[source.source_id], healthStale, observationsStale, now, demoMode,
  ));
  const knownCounts = statuses.filter((status) => status.count !== null);
  const allDetections = knownCounts.reduce((total, status) => total + (status.count ?? 0), 0);
  const detectionsPartial = knownCounts.length < sources.length;
  const staleEndpoints = (Object.keys(ENDPOINT_LABELS) as (keyof EndpointUpdatedAt)[])
    .filter((endpoint) => !demoMode && updatedAt[endpoint] !== undefined
      && endpointIsStale(endpoint, updatedAt, errors, now));
  const metricStatus = (stale: boolean, loaded: boolean) => demoMode ? "Mẫu"
    : !loaded ? "Chưa có" : stale ? "Đã cũ" : "Mới";
  const eventCount = metrics.reduce(
    (total, source) => total + Object.values(source.events).reduce((sum, count) => sum + count, 0),
    0,
  );
  const p95Values = metrics.map((source) => source.latency_ms.p95).filter((value): value is number => value !== null);
  const maxP95 = p95Values.length
    ? Math.max(...p95Values)
    : null;
  const visibleEvents = useMemo(() => {
    return events.filter((event) => {
      if (filter === "all") return true;
      if (filter === "alerts") return ALERT_TYPES.has(event.event_type);
      return event.event_type === filter;
    }).slice(0, 6);
  }, [events, filter]);
  const selected = sources.find((source) => source.source_id === selectedSource) ?? sources[0];
  const sourceSelected = selected?.source_id ?? null;
  const zonesStale = !demoMode && endpointIsStale("zones", updatedAt, errors, now);

  return (
    <>
      <section className="page-heading">
        <div>
          <div className="eyebrow">TRUNG TÂM VẬN HÀNH / TỔNG QUAN</div>
          <h1>Giám sát bể xử lý nước thải</h1>
          <p>Theo dõi độ phủ bọt, dị vật, tràn bể và trạng thái camera.</p>
        </div>
        <div className="heading-actions">
          <span className="updated-label">
            <Clock3 size={14} />
            {lastUpdated ? `Cập nhật ${formatTime(new Date(lastUpdated).toISOString())}` : "Chưa có dữ liệu"}
          </span>
          <button className="button button-secondary" onClick={onRefresh} disabled={refreshing}>
            <RefreshCw size={15} className={refreshing ? "spin" : ""} />
            Làm mới
          </button>
        </div>
      </section>

      {demoMode && (
        <div className="notice notice-demo"><CircleHelp size={17} /> Chế độ minh họa — số liệu bên dưới không phải dữ liệu vận hành.</div>
      )}
      {errorMessages.length > 0 && !demoMode && (
        <div className="notice notice-error">
          <WifiOff size={17} />
          <div><strong>Không lấy được một số dữ liệu từ API.</strong> Dữ liệu hiển thị gần nhất có thể đã cũ.
            <small>{errorMessages.map(([endpoint, message]) => `${endpoint}: ${message}`).join(" · ")}</small>
          </div>
        </div>
      )}

      {staleEndpoints.length > 0 && (
        <div className="notice notice-demo" role="status">
          <Clock3 size={17} />
          <div><strong>Một số dữ liệu đã cũ.</strong> Số liệu lưu lại không phản ánh chắc chắn trạng thái hiện tại.
            {staleEndpoints.map((endpoint) => (
              <small key={endpoint}>{ENDPOINT_LABELS[endpoint]}: lần nhận thành công cuối {formatTime(new Date(updatedAt[endpoint]!).toISOString())}</small>
            ))}
          </div>
        </div>
      )}
      <section className="metrics-grid" aria-label="Chỉ số hệ thống">
        <MetricCard title="Nguồn đang hoạt động" value={healthStale || !data.health ? "—" : `${activeCameras}/${sources.length}`} detail="Theo trạng thái kết nối camera" icon={Camera} tone="blue" status={metricStatus(healthStale, Boolean(data.health))} />
        <MetricCard title="Đối tượng hiện tại" value={knownCounts.length ? allDetections.toLocaleString("vi-VN") : "—"} detail={detectionsPartial ? `Chỉ có kết quả mới từ ${knownCounts.length}/${sources.length} nguồn` : "Tổng từ các kết quả AI hợp lệ"} icon={Activity} tone="green" status={demoMode ? "Mẫu" : !knownCounts.length ? "Chưa rõ" : detectionsPartial ? "Một phần" : "Mới"} />
        <MetricCard title="Sự kiện trong phiên" value={data.metrics ? eventCount.toLocaleString("vi-VN") : "—"} detail={metricsStale ? "Số liệu lần nhận thành công cuối" : "Theo thống kê của pipeline"} icon={AlertTriangle} tone="orange" status={metricStatus(metricsStale, Boolean(data.metrics))} />
        <MetricCard title="Độ trễ p95 cao nhất" value={maxP95 === null ? "—" : `${maxP95.toFixed(0)} ms`} detail={metricsStale ? "Số liệu lần nhận thành công cuối" : "Lớn nhất trong các nguồn có số liệu"} icon={Cpu} tone="violet" status={metricStatus(metricsStale, Boolean(data.metrics))} />
      </section>

      <section className="content-grid">
        <div className="panel source-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">NGUỒN DỮ LIỆU</span>
              <h2>Camera & luồng video <span className="count-pill">{sources.length}</span></h2>
            </div>
            <span className="live-indicator"><span className="status-dot" /> Tự động làm mới</span>
          </div>
          {sources.length > 0 ? (
            <div className="sources-grid">
              {sources.map((source) => (
                <SourceCard
                  key={source.source_id}
                  source={source}
                  observation={data.observations?.[source.source_id]}
                  updatedAt={updatedAt.observations ?? null}
                  healthStale={healthStale}
                  observationsStale={observationsStale}
                  now={now}
                  demoMode={demoMode}
                  selected={sourceSelected === source.source_id}
                  onSelect={() => setSelectedSource(source.source_id)}
                />
              ))}
            </div>
          ) : (
            <EmptyState icon={Camera} title="Chưa nhận được trạng thái nguồn" description="Kiểm tra CV service tại http://127.0.0.1:8080 rồi thử làm mới." />
          )}
        </div>

        <div className="panel health-panel">
          <div className="panel-heading">
            <div><span className="eyebrow">TÌNH TRẠNG</span><h2>Sức khỏe nguồn</h2></div>
            <Wifi size={18} className="muted-icon" />
          </div>
          {sources.length > 0 ? (
            <div className="health-list">
              {sources.map((source) => (
                <div className="health-row" key={source.source_id}>
                  <span className={`health-icon ${source.healthy && !healthStale ? "healthy" : "unhealthy"}`}>
                    {source.healthy && !healthStale ? <CheckCircle2 size={16} /> : <WifiOff size={16} />}
                  </span>
                  <div className="health-copy">
                    <strong>{source.source_id}</strong>
                    <span>{healthStale ? "Trạng thái đã cũ" : source.healthy ? "Đang nhận dữ liệu" : source.state}</span>
                  </div>
                  <span className={`health-value ${source.healthy && !healthStale ? "text-success" : "text-warning"}`}>
                    {healthStale || source.last_frame_age_s === null ? "—" : `${source.last_frame_age_s.toFixed(1)}s`}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState icon={CircleHelp} title="Chưa có dữ liệu sức khỏe" description="Trạng thái sẽ xuất hiện khi API kết nối thành công." compact />
          )}
          <div className="health-footer">
            <span>Khung hình bị bỏ</span>
            <strong>{sources.reduce((total, source) => total + source.frames_dropped, 0).toLocaleString("vi-VN")}</strong>
            <span className="health-footer-note"><ArrowDownRight size={13} /> Drop-oldest khi xử lý chậm</span>
          </div>
        </div>
      </section>

      {selected && <SourceDetails key={selected.source_id} source={selected}
        observation={data.observations?.[selected.source_id]} data={data} updatedAt={updatedAt}
        now={now} demoMode={demoMode} healthStale={healthStale} observationsStale={observationsStale}
        metricsStale={metricsStale} zonesStale={zonesStale} zonesError={errors.zones} />}

      <section className="panel event-panel">
        <div className="panel-heading event-heading">
          <div>
            <span className="eyebrow">THEO DÕI THỜI GIAN THỰC</span>
            <h2>Sự kiện gần đây <span className="count-pill">{events.length}</span></h2>
          </div>
          <label className="filter-control">
            <span className="sr-only">Lọc sự kiện</span>
            <select value={filter} onChange={(event) => setFilter(event.target.value)}>
              <option value="all">Tất cả sự kiện</option>
              <option value="alerts">Cảnh báo</option>
              <option value="zone_intrusion">Xâm nhập vùng</option>
              <option value="foreign_object">Dị vật</option>
              <option value="overflow">Tràn bể</option>
              <option value="water_colour_change">Thay đổi màu nước</option>
              <optgroup label="Trạng thái nguồn">
                <option value="source_offline">Mất kết nối</option>
                <option value="source_recovered">Đã kết nối lại</option>
                <option value="source_ended">Nguồn đã kết thúc</option>
              </optgroup>
            </select>
          </label>
        </div>
        {visibleEvents.length > 0 ? (
          <div className="event-table-wrap">
            <table className="event-table">
              <thead>
                <tr>
                  <th>Loại sự kiện</th>
                  <th>Nguồn</th>
                  <th>Chi tiết</th>
                  <th>Thời điểm</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {visibleEvents.map((event) => (
                  <tr key={event.event_id} onClick={() => setSelectedEvent(event)} tabIndex={0} onKeyDown={(keyEvent) => {
                    if (keyEvent.key === "Enter") setSelectedEvent(event);
                  }}>
                    <td><span className={`event-badge ${eventTone(event.event_type)}`}><span className="status-dot" />{eventLabel(event.event_type)}</span></td>
                    <td className="mono">{event.source_id}</td>
                    <td className="event-summary">{eventSummary(event)}</td>
                    <td className="time-cell">{formatTime(event.occurred_at)}</td>
                    <td><button className="row-action" aria-label={`Xem ${event.event_id}`} onClick={(clickEvent) => {
                      clickEvent.stopPropagation();
                      setSelectedEvent(event);
                    }}>Chi tiết</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState icon={AlertTriangle} title="Chưa có sự kiện phù hợp" description={events.length ? "Thử đổi bộ lọc sự kiện." : "Sự kiện từ CV service sẽ hiển thị tại đây."} compact />
        )}
      </section>
      <EventDetailsDialog event={selectedEvent} onClose={() => setSelectedEvent(null)} demoMode={demoMode} />
    </>
  );
}

function EmptyState({
  icon: Icon,
  title,
  description,
  compact = false,
}: {
  icon: typeof Camera;
  title: string;
  description: string;
  compact?: boolean;
}) {
  return (
    <div className={`empty-state ${compact ? "compact" : ""}`}>
      <span className="empty-icon"><Icon size={20} /></span>
      <strong>{title}</strong>
      <span>{description}</span>
    </div>
  );
}
