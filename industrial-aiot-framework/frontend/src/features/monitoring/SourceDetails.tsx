import { snapshotUrl } from "../../shared/api/client";
import type { 
  EndpointUpdatedAt, 
  MonitoringData, 
  SourceHealth, 
  Observation, 
  TankMeasurement, 
  FoamCoverageMeasurement, 
  OverflowMeasurement, 
  WaterColourMeasurement 
} from "../../shared/api/types";
import { formatDateTime } from "../events/eventPresentation";
import SnapshotPreview from "./SnapshotPreview";
import { sourceStatus } from "./monitoringStatus";

function foamReading(foam?: FoamCoverageMeasurement, observationError?: string) {
  const foamPct = foam?.foam_coverage_pct;
  const label = foam?.status === "calibrating"
    ? `Đang hiệu chuẩn${typeof foam.frames_left === "number" ? ` (còn ${foam.frames_left} khung)` : ""}`
    : foam?.status === "error" || (!foam && observationError)
      ? "Lỗi bộ phân tích"
      : foam?.status === "ok" && typeof foamPct === "number" && foamPct >= 0 && foamPct <= 100
        ? `${foamPct.toFixed(1)}%` : "Không rõ";
  return {
    label,
    updatedAt: foam?.updated_at ? formatDateTime(foam.updated_at) : "—",
    error: foam?.error ?? (!foam ? observationError : undefined),
  };
}

function overflowReading(overflow?: OverflowMeasurement) {
  if (!overflow) return null;
  const ready = overflow.status === "ok" && typeof overflow.active === "boolean";
  return {
    label: overflow.status === "learning"
      ? "Đang học nền"
      : overflow.status === "error" ? "Lỗi bộ phân tích"
        : ready ? overflow.active ? "Tràn bể" : "Không phát hiện tràn" : "Không rõ",
    tone: overflow.status === "learning" ? "warning"
      : overflow.status === "error" ? "danger"
        : ready && overflow.active ? "danger" : "neutral",
    changedPct: overflow.status === "ok" && typeof overflow.changed_ratio === "number"
      && overflow.changed_ratio >= 0 && overflow.changed_ratio <= 1
      ? `${(overflow.changed_ratio * 100).toFixed(1)}%` : "Không rõ",
    error: overflow.error,
  };
}

function waterColourDetails(waterColour?: WaterColourMeasurement) {
  const colourLabels: Record<string, string> = {
    black: "Đen",
    grey: "Xám",
    gray: "Xám",
    brown: "Nâu",
    yellow: "Vàng",
    green: "Xanh lá",
    blue: "Xanh dương",
    red: "Đỏ",
    white: "Trắng",
  };
  const label = !waterColour ? "Không rõ"
    : waterColour.status === "no_water" ? "Chưa có nước"
      : waterColour.status === "error" ? "Lỗi bộ phân tích"
        : waterColour.colour_vi
          ? `${waterColour.colour_vi.charAt(0).toLocaleUpperCase("vi-VN")}${waterColour.colour_vi.slice(1)}`
          : waterColour.colour ? colourLabels[waterColour.colour.toLowerCase()] ?? waterColour.colour : "Không rõ";
  return {
    label,
    updatedAt: waterColour?.updated_at ? formatDateTime(waterColour.updated_at) : "—",
    lab: waterColour?.lab?.map((value) => value.toFixed(2)).join(", ") ?? "—",
    hex: waterColour?.hex ?? "—",
    error: waterColour?.error,
  };
}

function TankAnalyzerCard({ tank, zones, observationError }: {
  tank: TankMeasurement;
  zones: string[];
  observationError?: string;
}) {
  const foam = foamReading(tank.foam_coverage, observationError);
  const overflow = overflowReading(tank.overflow);
  const waterColour = waterColourDetails(tank.water_colour);
  return (
    <article className="tank-analyzer-card">
      <h3>{tank.name ? `${tank.name} · ${tank.tank_id}` : tank.tank_id}</h3>
      <dl className="tank-analyzer-values">
        <div><dt>Bể</dt><dd>{zones.length ? zones.join(", ") : "Chưa cấu hình vùng"}</dd></div>
        <div>
          <dt>Độ phủ bọt</dt>
          <dd>{foam.label}</dd>
          {foam.error && <small className="camera-kpi-note">{foam.error}</small>}
        </div>
        <div><dt>Cập nhật độ phủ bọt</dt><dd>{foam.updatedAt}</dd></div>
        <div><dt>Màu nước</dt><dd>{waterColour.label}</dd>{waterColour.error && <small className="camera-kpi-note">{waterColour.error}</small>}</div>
        <div><dt>Cập nhật màu nước</dt><dd>{waterColour.updatedAt}</dd></div>
        <div><dt>Giá trị Lab</dt><dd>{waterColour.lab}</dd></div>
        <div><dt>Mã màu</dt><dd>{waterColour.hex}</dd></div>
        {overflow && (
          <>
            <div><dt>Cảnh báo tràn bể</dt><dd><span className={`event-badge ${overflow.tone}`}>{overflow.label}</span>{overflow.error && <small className="camera-kpi-note">{overflow.error}</small>}</dd></div>
            <div><dt>Tỉ lệ thay đổi</dt><dd>{overflow.changedPct}</dd></div>
          </>
        )}
      </dl>
    </article>
  );
}

interface SourceDetailsProps {
  source: SourceHealth;
  observation?: Observation;
  data: MonitoringData;
  updatedAt: EndpointUpdatedAt;
  now: number;
  demoMode: boolean;
  healthStale: boolean;
  observationsStale: boolean;
  metricsStale: boolean;
  zonesStale: boolean;
  zonesError?: string;
}

export default function SourceDetails({ source, observation, data, updatedAt, now, demoMode,
  healthStale, observationsStale, metricsStale, zonesStale, zonesError }: SourceDetailsProps) {
  const status = sourceStatus(source, observation, healthStale, observationsStale, now, demoMode);
  const validObservation = status.count !== null;
  const tracks = validObservation ? observation?.tracks ?? [] : [];
  const objectsInZones = tracks.filter((track) => track.zones.length > 0);
  const metrics = data.metrics?.sources.find((item) => item.source_id === source.source_id);
  const zoneConfig = data.zones?.sources.find((item) => item.source_id === source.source_id);
  const imageUrl = !demoMode && validObservation && updatedAt.observations !== undefined
    ? snapshotUrl(source.source_id, updatedAt.observations) : null;
  const showHealth = (value: number) => healthStale ? "—" : value.toLocaleString("vi-VN");
  const analyzers = !healthStale && !observationsStale ? observation?.analyzers : undefined;
  const foamCoverage = source.healthy ? analyzers?.foam_coverage : undefined;
  const foam = foamReading(foamCoverage, observation?.status === "error" ? observation.error : undefined);
  const overflow = source.healthy ? analyzers?.overflow : undefined;
  const waterColour = source.healthy ? analyzers?.water_colour : undefined;
  const waterColourDisplay = waterColourDetails(waterColour);
  const tanks = source.healthy ? observation?.tanks : undefined;
  const overflowDisplay = overflowReading(overflow);
  const zoneIds = Array.from(new Set([
    ...(zoneConfig?.zones.map((zone) => zone.zone_id) ?? []),
    ...tracks.flatMap((track) => track.zones),
    ...(overflow?.zone_id ? [overflow.zone_id] : []),
  ]));

  return (
    <section className="panel camera-detail-panel" aria-label={`Chi tiết camera ${source.source_id}`}>
      <div className="panel-heading">
        <div><span className="eyebrow">CAMERA ĐANG CHỌN</span><h2>Chi tiết camera · {source.source_id}</h2></div>
        <span className={`event-badge ${status.tone}`}>{status.label}</span>
      </div>
      <div className="camera-detail-grid">
        <div>
          <div className="camera-detail-preview">
            <SnapshotPreview src={imageUrl} sourceId={source.source_id}
              placeholder={demoMode ? "Khung hình minh họa · dữ liệu mẫu" : status.label} />
          </div>
          <p className="camera-frame-note">Ảnh có khung nhận diện, ID theo dõi và đường viền vùng giám sát; tự cập nhật theo lượt lấy dữ liệu.</p>
          <p className="camera-frame-note">Kết quả AI: {observation?.measured_at ? formatDateTime(observation.measured_at) : "Chưa có"}</p>
          <div className="camera-kpis">
            <dl className="camera-kpi-row">
              <div><dt>FPS đầu vào</dt><dd>{healthStale ? "—" : source.fps.toFixed(1)}</dd></div>
              <div><dt>FPS đầu ra</dt><dd>{healthStale ? "—" : source.processing_fps.toFixed(1)}</dd></div>
              <div><dt>Thời gian AI</dt><dd>{validObservation && observation?.infer_ms !== undefined ? `${observation.infer_ms.toFixed(0)} ms` : "—"}</dd></div>
              <div><dt>Lần kết nối lại</dt><dd>{showHealth(source.reconnects)}</dd></div>
            </dl>
            <dl className="camera-kpi-row">
              <div><dt>Khung hình đã nhận</dt><dd>{showHealth(source.frames_received)}</dd></div>
              <div><dt>Khung hình đã bỏ</dt><dd>{showHealth(source.frames_dropped)}</dd></div>
              <div><dt>Độ trễ khung hình</dt><dd>{validObservation && observation?.latency_ms !== undefined ? `${observation.latency_ms.toFixed(0)} ms` : "—"}</dd></div>
              <div><dt>Độ trễ p95{metricsStale ? " · đã cũ" : ""}</dt><dd>{!metricsStale && metrics?.latency_ms.p95 != null ? `${metrics.latency_ms.p95.toFixed(0)} ms` : "—"}</dd></div>
            </dl>
            {tanks ? (
              tanks.length ? (
                <div className="tank-analyzer-list">
                  {tanks.map((tank) => {
                    const tankZones = Array.from(new Set([
                      ...(zoneConfig?.zones.filter((zone) => zone.tank_id === tank.tank_id).map((zone) => zone.zone_id) ?? []),
                      ...(tank.overflow?.zone_id ? [tank.overflow.zone_id] : []),
                    ]));
                    return <TankAnalyzerCard key={tank.tank_id} tank={tank} zones={tankZones}
                      observationError={observation?.status === "error" ? observation.error : undefined} />;
                  })}
                </div>
              ) : <p className="detail-empty">Camera chưa khai báo bể theo dõi.</p>
            ) : (
              <dl className="camera-kpi-row camera-kpi-row-six">
                <div>
                  <dt>Bể</dt>
                  <dd className="camera-kpi-zones">
                    {zoneIds.length ? zoneIds.map((zoneId) => <span className="camera-kpi-zone" key={zoneId}>{zoneId}</span>) : "Chưa cấu hình vùng"}
                  </dd>
                </div>
                {overflowDisplay ? (
                  <>
                    <div><dt>Cảnh báo tràn bể</dt><dd><span className={`event-badge ${overflowDisplay.tone}`}>{overflowDisplay.label}</span></dd></div>
                    <div><dt>Tỉ lệ thay đổi</dt><dd>{overflowDisplay.changedPct}</dd></div>
                  </>
                ) : <div><dt>Cảnh báo tràn bể</dt><dd>Không rõ</dd></div>}
                <div>
                  <dt>Độ phủ bọt</dt>
                  <dd>{foam.label}</dd>
                  {foam.error && <small className="camera-kpi-note">{foam.error}</small>}
                </div>
                <div><dt>Cập nhật độ phủ bọt</dt><dd>{foam.updatedAt}</dd></div>
                <div>
                  <dt>Màu nước</dt>
                  <dd>{waterColourDisplay.label}</dd>
                  {waterColourDisplay.updatedAt !== "—" && <small className="camera-kpi-note">Cập nhật {waterColourDisplay.updatedAt}</small>}
                </div>
              </dl>
            )}
          </div>
          {source.last_error && <div className="notice notice-error">Camera: {source.last_error}</div>}
          {observation?.status === "error" && <div className="notice notice-error">AI: {observation.error}</div>}
        </div>
        <div className="camera-detail-information">
          <div className="detail-section-heading"><h3>Đối tượng được theo dõi</h3><span>{validObservation ? `${status.count} đối tượng` : "Chưa xác định"}</span></div>
          <p className="camera-detail-summary">Đối tượng trong vùng giám sát: <strong>{validObservation ? objectsInZones.length : "—"}</strong></p>
          {validObservation ? tracks.length ? (
            <div className="event-table-wrap">
              <table className="event-table track-table">
                <caption className="sr-only">ID theo dõi và vùng giám sát của camera {source.source_id}</caption>
                <thead><tr><th>ID</th><th>Loại</th><th>Độ tin cậy</th><th>Vị trí</th></tr></thead>
                <tbody>{tracks.map((track) => (
                  <tr key={track.track_id} className={track.zones.length ? "track-in-zone" : ""}>
                    <td className="mono">#{track.track_id}</td><td>{track.class === "person" ? "Người" : track.class === "foreign_object" ? "Dị vật" : track.class}</td>
                    <td>{(track.confidence * 100).toFixed(0)}%</td>
                    <td>{track.zones.length ? track.zones.join(", ") : "Ngoài vùng giám sát"}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          ) : <p className="detail-empty">Không có đối tượng được theo dõi trong kết quả này.</p>
            : <p className="detail-empty">{status.label}. Chưa thể xác định trạng thái đối tượng hiện tại.</p>}
          <p className="camera-frame-note">ID có thể thay đổi sau khi mất dấu hoặc khởi động lại. Đối tượng vừa vào vùng chưa nhất thiết đã đủ thời gian để phát cảnh báo.</p>

          <div className="detail-section-heading"><h3>Vùng giám sát đã cấu hình</h3><span>{zoneConfig ? `${zoneConfig.zones.length} vùng` : "Chưa có dữ liệu"}</span></div>
          {zonesStale && <div className="notice notice-demo">{zonesError ? "Chưa lấy được cấu hình vùng mới nhất." : "Cấu hình vùng chưa có hoặc đã cũ."} {zoneConfig ? "Đang hiển thị cấu hình nhận gần nhất." : "Kiểm tra kết nối và phiên bản CV API."}</div>}
          {zoneConfig?.zones.map((zone) => {
            const occupants = tracks.filter((track) => track.zones.includes(zone.zone_id));
            return (
              <article className="zone-detail-card" key={zone.zone_id}>
                <h4>{zone.zone_id}</h4>
                <dl>
                  <div><dt>Thời gian trong vùng để cảnh báo</dt><dd>{zone.min_dwell_s} giây</dd></div>
                  <div><dt>Thời gian xác nhận đã rời vùng</dt><dd>{zone.lost_timeout_s} giây</dd></div>
                  <div><dt>Loại sự kiện</dt><dd>{zone.event_type === "foreign_object" ? "Dị vật" : zone.event_type === "zone_intrusion" ? "Xâm nhập vùng" : "—"}</dd></div>
                  <div><dt>Đối tượng áp dụng</dt><dd>{zone.classes?.map((name) => name === "person" ? "Người" : name === "foreign_object" ? "Dị vật" : name).join(", ") ?? "Tất cả"}</dd></div>
                  <div><dt>Đối tượng đang trong vùng</dt><dd>{validObservation && !zonesStale ? `${occupants.length}${occupants.length ? ` · ${occupants.map((track) => `#${track.track_id}`).join(", ")}` : ""}` : "Chưa xác định"}</dd></div>
                </dl>
                <details><summary>Tọa độ vùng trên ảnh gốc (pixel)</summary><p className="zone-coordinates">{zone.polygon.map(([x, y]) => `(${x}, ${y})`).join(" → ")}</p></details>
              </article>
            );
          })}
          {zoneConfig?.zones.length === 0 && <p className="detail-empty">Camera này chưa cấu hình vùng giám sát.</p>}
          <p className="camera-frame-note">Cấu hình vùng hiện được đọc từ file cấu hình của CV. Chỉnh sửa file rồi khởi động lại CV để áp dụng.</p>
        </div>
      </div>
    </section>
  );
}
