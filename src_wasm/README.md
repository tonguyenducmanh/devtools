## Folder này chứa source code WebAssembly

Mong muốn tận dụng các tool được build bằng ngôn ngữ lập trình khác tối ưu về performance hơn

Sau đó sẽ được import ngược về web app

## Cấu trúc

```text
src_wasm/
├── iron_rdp/       # Remote Desktop (Rust → wasm-pack)  → pkg/rdp
├── dotnet_wrapper/ # .NET Wrapper (C#)                 → pkg/dotnet
└── pkg/            # Output đã build — KHÔNG commit vào repo, KHÔNG phải git submodule
```

## Quy tắc quan trọng

- **Không dùng git submodule.** `pkg/` là thư mục **output** (~58 MB) và **đã gitignore** —
  không commit vào repo. Clone mới sẽ không có `pkg/`, phải chạy `scripts/build/build_wasm.sh` một lần.
- Vì repo không chứa wasm, **Cloudflare Pages không tự build được**: deploy thủ công bằng
  `scripts/deploy/deploy_cloudflare.sh` (build local → `wrangler pages deploy`). Đừng bật Git integration
  trên Cloudflare Pages.
- `src_wasm/*/external_repo/` được `.gitignore` và chỉ clone **on-demand** khi bạn muốn
  build lại wasm (xem `scripts/fetch/fetch_wasm_sources.sh`).

Build tất cả: `./scripts/build/build_wasm.sh` (xem `docs/development.md`).