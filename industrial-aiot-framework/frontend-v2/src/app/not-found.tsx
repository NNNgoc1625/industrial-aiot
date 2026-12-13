import { LinkButton } from "@/components/atoms/LinkButton";

export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center bg-slate-100 p-6 text-center">
      <div>
        <p className="text-sm font-semibold text-brand-700">404</p>
        <h1 className="mt-1 text-xl font-semibold text-slate-900">Không tìm thấy trang</h1>
        <LinkButton href="/" variant="primary" className="mt-5">Về trang tổng quan</LinkButton>
      </div>
    </div>
  );
}
