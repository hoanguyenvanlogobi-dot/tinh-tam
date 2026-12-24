// Bộ bài văn khấn truyền thống: Rằm, Mùng 1, Lễ Phật và các ngày Lễ / Tết
const VAN_KHAN = [
  {
    id: 'vk-ram-mung1-phat',
    cat: 'ram',
    title: 'Văn khấn Rằm & Mùng 1 — Ban Tam Bảo (Cầu an tại gia)',
    when: 'Ngày Mùng 1 (Sóc) và ngày Rằm (Vọng) hằng tháng',
    offerings: 'Hương, hoa tươi, nước sạch, trái cây ngũ quả (chay tịnh).',
    lines: [
      'Nam mô A Di Đà Phật! (3 lần)',
      'Con kính lạy mười phương chư Phật, chư vị Bồ Tát, chư Hiền Thánh Tăng.',
      'Con kính lạy Đức Bổn Sư Thích Ca Mâu Ni Phật.',
      'Con kính lạy Đức Phật A Di Đà, Đức Quán Thế Âm Bồ Tát, Đức Địa Tạng Vương Bồ Tát.',
      'Hôm nay là ngày … tháng … năm … (Âm lịch).',
      'Tín chủ con là: {NAME}, ngụ tại: …',
      'Nhân ngày Sóc (Mùng 1) / ngày Vọng (Rằm), tín chủ con thành tâm sửa biện hương hoa, lễ vật thanh tịnh dâng lên trước Tam Bảo.',
      'Cúi xin chư Phật, chư Bồ Tát từ bi chứng minh, gia hộ cho gia đình chúng con thân tâm an lạc, tật bệnh tiêu trừ, tai qua nạn khỏi, giữ gìn tâm thiện, biết làm lành lánh dữ, sống đời hòa thuận và tinh tấn tu tập.',
      'Nguyện đem công đức lành hôm nay hồi hướng đến cha mẹ hiện tiền tăng long phước thọ, cha mẹ nhiều đời và cửu huyền thất tổ được siêu sinh tịnh độ, pháp giới chúng sinh đều trọn thành Phật đạo.',
      'Nam mô A Di Đà Phật! (3 lần)'
    ]
  },
  {
    id: 'vk-ram-mung1-giatien',
    cat: 'ram',
    title: 'Văn khấn Rằm & Mùng 1 — Thổ Công & Gia tiên tại nhà',
    when: 'Ngày Mùng 1 và ngày Rằm hằng tháng',
    offerings: 'Hương, hoa tươi, trầu cau, nước sạch, mâm cơm chay hoặc mặn thanh tịnh.',
    lines: [
      'Nam mô A Di Đà Phật! (3 lần)',
      'Con kính lạy Hoàng Thiên Hậu Thổ chư vị Tôn thần.',
      'Con kính lạy ngài Bản cảnh Thành hoàng, ngài Bản xứ Thổ địa, ngài Bản gia Táo quân cùng chư vị Tôn thần.',
      'Con kính lạy Tổ tiên, Cao Tằng Tổ Khảo, Cao Tằng Tổ Tỷ, chư vị Hương linh nội ngoại họ …',
      'Hôm nay là ngày … tháng … năm … (Âm lịch).',
      'Tín chủ con là: {NAME}, cùng toàn gia ngụ tại: …',
      'Thành tâm sửa biện hương hoa lễ vật, trà quả thắp nén tâm hương kính dâng trước án.',
      'Chúng con kính mời chư vị Tôn thần, gia tiên nội ngoại giáng lâm trước án, chứng giám lòng thành, thụ hưởng lễ vật.',
      'Cúi xin phù hộ độ trì cho toàn gia chúng con bốn mùa bình an, sức khỏe dồi dào, công việc hanh thông, con cháu hiếu thảo, gia đạo hưng thịnh.',
      'Chúng con lễ bạc tâm thành, cúi xin được phù hộ độ trì.',
      'Nam mô A Di Đà Phật! (3 lần)'
    ]
  },
  {
    id: 'vk-ram-thang-gieng',
    cat: 'le',
    title: 'Văn khấn Rằm tháng Giêng (Lễ Thượng Nguyên)',
    when: 'Ngày 15 tháng Giêng Âm lịch',
    offerings: 'Hương, hoa tươi, oản quả, chè xôi, nước sạch (lễ chay dâng Phật và lễ cúng gia tiên).',
    lines: [
      'Nam mô A Di Đà Phật! (3 lần)',
      'Con kính lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.',
      'Con kính lạy Đức Bổn Sư Thích Ca Mâu Ni Phật, Đức Quán Thế Âm Bồ Tát.',
      'Con kính lạy Hoàng Thiên Hậu Thổ chư vị Tôn thần, Tổ tiên nội ngoại.',
      'Hôm nay là ngày Rằm tháng Giêng (Tết Nguyên Tiêu), năm … (Âm lịch).',
      'Tín chủ con là: {NAME}, ngụ tại: …',
      'Nhân tiết Thượng Nguyên, ngày Rằm đầu tiên của năm mới, tín chủ con thành tâm sắm sửa hương hoa lễ vật dâng lên trước án.',
      'Cúi xin chư Phật, chư vị Tôn thần và gia tiên chứng giám, gia hộ cho cả gia đình một năm mới bình an vô sự, tâm trí sáng suốt, vạn sự cát tường, gieo trồng phước đức.',
      'Nam mô A Di Đà Phật! (3 lần)'
    ]
  },
  {
    id: 'vk-phat-dan',
    cat: 'le',
    title: 'Văn khấn Lễ Phật Đản (Rằm tháng Tư)',
    when: 'Từ Mùng 8 đến Rằm tháng Tư Âm lịch',
    offerings: 'Hương trầm, hoa sen hoặc hoa tươi, nước sạch, trái cây, lễ phẩm chay.',
    lines: [
      'Nam mô Bổn Sư Thích Ca Mâu Ni Phật! (3 lần)',
      'Ngưỡng bạch Đức Thế Tôn, bậc Đạo sư của trời người, bậc Đại Giác Ngộ.',
      'Hôm nay là ngày Rằm tháng Tư năm … (Âm lịch), ngày kỷ niệm Đức Phật Thích Ca Mâu Ni thị hiện đản sinh nơi vườn Lâm-tỳ-ni.',
      'Đệ tử con là: {NAME}, cùng gia đình thành tâm dâng hương hoa, tịnh thủy, quả phẩm cúng dường lên Đức Từ Phụ.',
      'Chúng con xin phát nguyện học theo hạnh từ bi, trí tuệ và vô úy của Ngài; giữ gìn ngũ giới, nói lời ái ngữ, làm việc lợi ích cho mình và cho mọi người.',
      'Nguyện cầu thế giới hòa bình, nhân dân an lạc, mưa thuận gió hòa, mọi loài đều hướng về ánh sáng Chánh pháp.',
      'Nam mô Bổn Sư Thích Ca Mâu Ni Phật! (3 lần)'
    ]
  },
  {
    id: 'vk-vu-lan',
    cat: 'le',
    title: 'Văn khấn Lễ Vu Lan Báo Hiếu (Rằm tháng Bảy)',
    when: 'Tháng Bảy Âm lịch (chính lễ ngày 15/7)',
    offerings: 'Hương, hoa, trái cây, mâm cơm chay thanh tịnh dâng Phật và cúng gia tiên.',
    lines: [
      'Nam mô Đại Hiếu Mục Kiền Liên Bồ Tát! (3 lần)',
      'Con kính lạy mười phương chư Phật, chư vị Bồ Tát, chư Hiền Thánh Tăng.',
      'Con kính lạy Đức Địa Tạng Vương Bồ Tát, Đức Quán Thế Âm Bồ Tát.',
      'Con kính lạy Cửu huyền Thất tổ, cha mẹ nhiều đời nhiều kiếp, cùng hương linh gia tiên nội ngoại.',
      'Hôm nay là ngày Rằm tháng Bảy, tiết Vu Lan Báo Hiếu năm … (Âm lịch).',
      'Đệ tử con là: {NAME}, ngụ tại: …',
      'Nhớ công ơn sinh thành dưỡng dục sâu dày như trời biển của cha mẹ, con thành tâm thiết lễ hương hoa, tịnh phẩm dâng lên Tam Bảo và gia tiên.',
      'Nguyện đem công đức trì tụng, bố thí và làm lành hôm nay hồi hướng cho cha mẹ hiện tiền được mạnh khỏe, an vui, tăng trưởng thiện căn; cha mẹ và cửu huyền thất tổ đã quá vãng được nương nhờ oai lực Tam Bảo, lìa khổ được vui, siêu sinh cõi lành.',
      'Nam mô A Di Đà Phật! (3 lần)'
    ]
  },
  {
    id: 'vk-trung-thu',
    cat: 'le',
    title: 'Văn khấn Rằm tháng Tám (Tết Trung Thu)',
    when: 'Ngày 15 tháng Tám Âm lịch',
    offerings: 'Hương, hoa, mâm ngũ quả, bánh Trung Thu, trà thơm.',
    lines: [
      'Nam mô A Di Đà Phật! (3 lần)',
      'Con kính lạy Hoàng Thiên Hậu Thổ chư vị Tôn thần.',
      'Con kính lạy các ngài Thần linh bản xứ, Tổ tiên nội ngoại.',
      'Hôm nay là ngày Rằm tháng Tám năm … (Âm lịch), tiết Trung Thu trăng tròn thu mát.',
      'Tín chủ con là: {NAME}, cùng gia đình ngụ tại: …',
      'Thành tâm sửa biện hương hoa, trà quả, bánh trái kính dâng trước án, tạ ơn Trời Đất, Thần linh và Tổ tiên đã che chở trong suốt mùa qua.',
      'Cúi xin gia hộ cho gia đạo đoàn viên, hòa thuận, con cháu thông minh hiếu học, sức khỏe an khang.',
      'Nam mô A Di Đà Phật! (3 lần)'
    ]
  },
  {
    id: 'vk-ha-nguyen',
    cat: 'le',
    title: 'Văn khấn Rằm tháng Mười (Lễ Hạ Nguyên / Cơm Mới)',
    when: 'Ngày 15 tháng Mười Âm lịch',
    offerings: 'Hương, hoa, cơm gạo mới, chè xôi, nước sạch, hoa quả.',
    lines: [
      'Nam mô A Di Đà Phật! (3 lần)',
      'Con kính lạy mười phương chư Phật, Hoàng Thiên Hậu Thổ chư vị Tôn thần.',
      'Con kính lạy Tổ tiên nội ngoại, Cửu huyền Thất tổ.',
      'Hôm nay là ngày Rằm tháng Mười, tiết Hạ Nguyên (Tết Cơm Mới) năm … (Âm lịch).',
      'Tín chủ con là: {NAME}, ngụ tại: …',
      'Thành tâm kính dâng hương hoa, ngũ cốc gạo mới vừa thu hoạch để tạ ơn Trời Phật, Thần linh và Tổ tiên đã ban cho mưa thuận gió hòa, mùa màng tươi tốt, cuộc sống no đủ.',
      'Nguyện cầu cho gia đình bình an, biết trân trọng hạt gạo và công sức muôn loài, tiếp tục vun bồi phước thiện.',
      'Nam mô A Di Đà Phật! (3 lần)'
    ]
  },
  {
    id: 'vk-ong-tao',
    cat: 'tet',
    title: 'Văn khấn Ông Công Ông Táo (23 tháng Chạp)',
    when: 'Ngày 23 tháng Chạp Âm lịch (trước 12h trưa)',
    offerings: 'Hương, hoa, trầu cau, mâm cỗ (chay hoặc mặn), nước sạch, trà.',
    lines: [
      'Nam mô A Di Đà Phật! (3 lần)',
      'Con kính lạy ngài Đông Trù Tư Mệnh Táo Phủ Thần Quân.',
      'Tín chủ con là: {NAME}, cùng toàn gia ngụ tại: …',
      'Hôm nay là ngày 23 tháng Chạp năm … (Âm lịch), tín chủ con thành tâm sửa biện hương hoa phẩm vật kính dâng lên Tôn thần, kính tiễn Tôn thần lên chầu Ngọc Hoàng Thượng Đế.',
      'Cảm tạ Tôn thần suốt một năm qua đã giữ gìn bếp lửa gia đình êm ấm, che chở mọi người trong nhà được bình an.',
      'Kính mong Tôn thần tấu trình những điều tốt đẹp, phù hộ cho toàn gia năm mới tai qua nạn khỏi, gia đạo an khang, giữ lòng ngay thẳng thiện lương.',
      'Nam mô A Di Đà Phật! (3 lần)'
    ]
  },
  {
    id: 'vk-tat-nien',
    cat: 'tet',
    title: 'Văn khấn Lễ Tất Niên (Cuối năm)',
    when: 'Chiều ngày 29 hoặc 30 tháng Chạp Âm lịch',
    offerings: 'Hương, hoa tươi, mâm ngũ quả, bánh chưng, mâm cơm tất niên.',
    lines: [
      'Nam mô A Di Đà Phật! (3 lần)',
      'Con kính lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.',
      'Con kính lạy Hoàng Thiên Hậu Thổ chư vị Tôn thần, ngài Bản cảnh Thành hoàng, Bản xứ Thổ địa, Táo quân.',
      'Con kính lạy Tổ tiên nội ngoại, Cửu huyền Thất tổ.',
      'Hôm nay là ngày … tháng Chạp năm … (Âm lịch), thời khắc cuối năm cũ chuẩn bị bước sang năm mới.',
      'Tín chủ con là: {NAME}, cùng toàn thể gia quyến ngụ tại: …',
      'Thành tâm sửa biện mâm cơm tất niên, hương hoa trà quả kính dâng trước án để tạ ơn Trời Phật, chư vị Thần linh và Tổ tiên đã phù hộ độ trì suốt một năm qua.',
      'Chúng con trân trọng kính mời hương linh ông bà, cha mẹ và gia tiên nội ngoại về sum họp cùng con cháu trong những ngày Tết cổ truyền, chứng giám lòng thành và phù hộ cho gia đình sang năm mới an khang, thịnh vượng.',
      'Nam mô A Di Đà Phật! (3 lần)'
    ]
  },
  {
    id: 'vk-giao-thua',
    cat: 'tet',
    title: 'Văn khấn Giao Thừa (Đón năm mới)',
    when: 'Thời khắc 0h00 đêm Giao Thừa (chuyển giao năm cũ – năm mới)',
    offerings: 'Hương, hoa tươi, mâm ngũ quả, trà, nước sạch, bánh chưng/xôi chè.',
    lines: [
      'Nam mô A Di Đà Phật! (3 lần)',
      'Con kính lạy Đức Đương Lai Hạ Sinh Di Lặc Tôn Phật.',
      'Con kính lạy Hoàng Thiên Hậu Thổ chư vị Tôn thần.',
      'Con kính lạy ngài Đương niên Hành khiển Thái tuế Chí đức Tôn thần, chư vị Thần linh bản xứ và gia tiên nội ngoại.',
      'Nay là phút thiêng liêng Giao thừa chuyển từ năm cũ sang năm mới … (Âm lịch).',
      'Tín chủ con là: {NAME}, ngụ tại: …',
      'Nhân thời khắc đầu xuân năm mới, tín chủ con thành tâm dâng hương hoa trà quả, kính tiễn vị Tôn thần năm cũ và nghinh đón vị Tôn thần năm mới giáng lâm.',
      'Cúi xin chư Phật, chư vị Tôn thần và gia tiên gia hộ cho gia đình chúng con một năm mới thân tâm thường an lạc, trí tuệ sáng suốt, công việc thuận lợi, gia đạo bình an, vạn sự cát tường.',
      'Nam mô A Di Đà Phật! (3 lần)'
    ]
  },
  {
    id: 'vk-mung1-tet',
    cat: 'tet',
    title: 'Văn khấn Mùng 1 Tết Nguyên Đán',
    when: 'Sáng ngày Mùng 1 tháng Giêng Âm lịch',
    offerings: 'Hương, hoa tươi, ngũ quả, bánh chưng, trà thơm, mâm cơm đầu năm.',
    lines: [
      'Nam mô A Di Đà Phật! (3 lần)',
      'Con kính lạy mười phương chư Phật, Đức Phật Di Lặc tôn quý.',
      'Con kính lạy Hoàng Thiên Hậu Thổ chư vị Tôn thần, Thổ địa, Táo quân.',
      'Con kính lạy Tổ tiên, Cao Tằng Tổ Khảo, Cao Tằng Tổ Tỷ, chư vị Hương linh nội ngoại.',
      'Hôm nay là ngày Mùng 1 tháng Giêng, Tết Nguyên Đán năm … (Âm lịch).',
      'Tín chủ con là: {NAME}, cùng toàn gia ngụ tại: …',
      'Đầu xuân năm mới, gia đình chúng con thành tâm dâng hương hoa, lễ vật kính dâng Tam Bảo, chư vị Tôn thần và gia tiên.',
      'Kính chúc ông bà tổ tiên an vui nơi cõi tịnh, cúi xin phù hộ độ trì cho con cháu trong năm mới sức khỏe dồi dào, tâm tính hiền hòa, làm ăn chân chính, gia đình hạnh phúc sum vầy.',
      'Nam mô A Di Đà Phật! (3 lần)'
    ]
  },
  {
    id: 'vk-mung2-tet',
    cat: 'tet',
    title: 'Văn khấn Mùng 2 Tết Nguyên Đán',
    when: 'Ngày Mùng 2 tháng Giêng Âm lịch',
    offerings: 'Hương, hoa tươi, trái cây, trà nước, bánh chưng và mâm cơm cúng gia tiên.',
    lines: [
      'Nam mô A Di Đà Phật! (3 lần)',
      'Con kính lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.',
      'Con kính lạy Hoàng Thiên Hậu Thổ chư vị Tôn thần, Thổ địa, Táo quân.',
      'Con kính lạy Tổ tiên, Cao Tằng Tổ Khảo, Cao Tằng Tổ Tỷ, chư vị Hương linh nội ngoại.',
      'Hôm nay là ngày Mùng 2 tháng Giêng năm … (Âm lịch).',
      'Tín chủ con là: {NAME}, cùng toàn gia ngụ tại: …',
      'Nhân ngày xuân Mùng 2 Tết, gia đình chúng con thành tâm dâng hương hoa, trà quả và mâm cơm kính mời chư vị Tôn thần, ông bà tổ tiên nội ngoại thụ hưởng.',
      'Cúi xin chư vị Tôn thần và gia tiên phù hộ cho đại gia đình trên dưới hòa thuận, anh em sum vầy, sức khỏe an khang, mọi việc trong năm mới đều thuận lợi, cát tường.',
      'Nam mô A Di Đà Phật! (3 lần)'
    ]
  },
  {
    id: 'vk-mung3-tet',
    cat: 'tet',
    title: 'Văn khấn Mùng 3 Tết Nguyên Đán',
    when: 'Ngày Mùng 3 tháng Giêng Âm lịch',
    offerings: 'Hương, hoa tươi, trái cây, trà nước, xôi chè hoặc mâm cơm thanh tịnh.',
    lines: [
      'Nam mô A Di Đà Phật! (3 lần)',
      'Con kính lạy mười phương chư Phật, chư vị Bồ Tát.',
      'Con kính lạy Hoàng Thiên Hậu Thổ chư vị Tôn thần, Bản gia Thổ công, Táo quân.',
      'Con kính lạy Tổ tiên nội ngoại, Cửu huyền Thất tổ.',
      'Hôm nay là ngày Mùng 3 tháng Giêng năm … (Âm lịch).',
      'Tín chủ con là: {NAME}, ngụ tại: …',
      'Trong không khí đầu xuân ấm áp ngày Mùng 3 Tết, tín chủ con thành tâm thắp nén tâm hương, dâng lễ bạc lòng thành lên Tam Bảo, chư vị Tôn thần và gia tiên.',
      'Kính nguyện gia đình một năm mới tâm thân an ổn, làm ăn chân chính hanh thông, biết gieo nhân lành và tích lũy phước đức mỗi ngày.',
      'Nam mô A Di Đà Phật! (3 lần)'
    ]
  },
  {
    id: 'vk-hoa-vang',
    cat: 'tet',
    title: 'Văn khấn Lễ Hóa Vàng (Tiễn gia tiên sau Tết)',
    when: 'Thường từ Mùng 3 đến Mùng 7 tháng Giêng Âm lịch',
    offerings: 'Hương, hoa, trái cây, trà nước, mâm cơm lễ tạ.',
    lines: [
      'Nam mô A Di Đà Phật! (3 lần)',
      'Con kính lạy Hoàng Thiên Hậu Thổ chư vị Tôn thần.',
      'Con kính lạy Tổ tiên nội ngoại, Cửu huyền Thất tổ.',
      'Hôm nay là ngày … tháng Giêng năm … (Âm lịch).',
      'Tín chủ con là: {NAME}, cùng toàn gia ngụ tại: …',
      'Những ngày đầu xuân đã viên mãn, tín chủ con thành tâm sửa biện lễ tạ kính dâng lên chư vị Tôn thần và ông bà tổ tiên.',
      'Chúng con xin bái tạ và kính tiễn gia tiên nội ngoại, cúi xin Tổ tiên tiếp tục che chở, phù hộ cho con cháu suốt cả năm bình an, thuận hòa, tinh tấn tu sửa thân tâm.',
      'Nam mô A Di Đà Phật! (3 lần)'
    ]
  },
  {
    id: 'vk-thanh-minh',
    cat: 'tet',
    title: 'Văn khấn Tiết Thanh Minh (Tảo mộ & Gia tiên)',
    when: 'Tiết Thanh Minh (khoảng đầu tháng Ba Âm lịch)',
    offerings: 'Hương, hoa tươi, trái cây, nước sạch, trầu cau, bánh kẹo hoặc xôi chè.',
    lines: [
      'Nam mô A Di Đà Phật! (3 lần)',
      'Con kính lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.',
      'Con kính lạy ngài Địa Tạng Vương Bồ Tát, ngài Bản cảnh Thành hoàng, Thổ địa, Sơn thần cai quản nơi phần mộ.',
      'Con kính lạy Tổ tiên, ông bà, cha mẹ và chư vị Hương linh họ …',
      'Hôm nay là ngày … tháng … năm … (Âm lịch), nhân tiết Thanh Minh tảo mộ.',
      'Tín chủ con là: {NAME}, cùng con cháu trong gia đình thành tâm sửa biện hương hoa, lễ vật thanh tịnh dâng lên trước phần mộ và bàn thờ gia tiên.',
      'Chúng con xin phép chư vị Tôn thần được dọn dẹp, sửa sang phần mộ cho sạch đẹp, trang nghiêm; đồng thời kính mời hương linh gia tiên về chứng giám lòng hiếu kính của con cháu.',
      'Nguyện đem công đức lành hôm nay hồi hướng cho chư vị Hương linh được nhẹ nhàng siêu thoát, an trú nơi cõi lành; phù hộ con cháu đời đời hiếu thuận, bình an.',
      'Nam mô A Di Đà Phật! (3 lần)'
    ]
  },
  {
    id: 'vk-ngay-gio',
    cat: 'tet',
    title: 'Văn khấn Ngày Giỗ (Giỗ Ông Bà / Cha Mẹ / Thân nhân)',
    when: 'Ngày kỵ (ngày mất theo Âm lịch) hằng năm',
    offerings: 'Hương, hoa tươi, trái cây, trà nước, mâm cơm chay hoặc mặn (tùy gia phong).',
    lines: [
      'Nam mô A Di Đà Phật! (3 lần)',
      'Con kính lạy mười phương chư Phật, Đức Địa Tạng Vương Bồ Tát, Đức Quán Thế Âm Bồ Tát.',
      'Con kính lạy Hoàng Thiên Hậu Thổ chư vị Tôn thần, Bản gia Thổ địa, Táo quân.',
      'Con kính lạy Tổ tiên nội ngoại, Cửu huyền Thất tổ.',
      'Hôm nay là ngày … tháng … năm … (Âm lịch), chính ngày Giỗ của hương linh: … (họ tên/vai vế người quá cố).',
      'Tín chủ con là: {NAME}, cùng toàn thể con cháu gia quyến thành tâm sửa biện hương hoa, trà quả, mâm cơm thanh tịnh kính dâng trước linh sàng.',
      'Kính mời hương linh … cùng liệt vị Tổ tiên nội ngoại giáng lâm về nhà, chứng giám tấm lòng thành kính tưởng nhớ của con cháu, thụ hưởng lễ vật.',
      'Chúng con xin hồi hướng công đức niệm Phật, làm lành hôm nay cầu cho hương linh … sớm được siêu sinh Tịnh Độ, lìa khổ được vui; đồng thời phù hộ cho gia đình trên thuận dưới hòa, giữ gìn nề nếp hiếu đạo.',
      'Nam mô A Di Đà Phật! (3 lần)'
    ]
  }
];
