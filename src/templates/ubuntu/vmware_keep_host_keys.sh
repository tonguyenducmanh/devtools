# Không cho VMware/Omnissa Horizon Client gửi phím Windows và Print Screen vào máy ảo,
# để Ubuntu bên ngoài nhận được (phím Super, chụp màn hình).
# 0x15b: Windows trái | 0x15c: Windows phải | 0x137: Print Screen
# Lưu ý: ghi đè file view-keycombos-config nếu đã có.
# Chạy xong thì thoát hẳn Horizon Client rồi mở lại.

D=/etc/vmware
[ -d /usr/lib/omnissa ] && D=/etc/omnissa

sudo mkdir -p "$D"
printf '0x15b\n0x15c\n0x137\n' | sudo tee "$D/view-keycombos-config"
