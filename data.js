const DISCLAIMER = 'Các công đức trên thuộc giáo lý và niềm tin Phật giáo. Thọ trì là tiếp nhận, ghi nhớ và thực hành lời dạy. Trang chỉ đếm lượt gõ, không quy đổi số biến thành phước báo.';

const B_ADIDA = {
  title: 'Trì danh và nguyện vãng sinh',
  text: 'Kinh A Di Đà dạy rằng người giữ danh hiệu Phật A Di Đà từ một đến bảy ngày, nhất tâm không tạp loạn, khi lâm chung được Phật cùng thánh chúng hiện đến, tâm không điên đảo và được sinh về cõi Cực Lạc. Kinh khuyên người nghe phát nguyện vãng sinh.',
  quote: 'Xá-Lợi-Phất! Nếu có thiện nam tử, thiện nữ nhân nghe nói đức Phật A Di Đà, rồi chấp trì danh hiệu, hoặc một ngày, hoặc hai ngày… hoặc bảy ngày, nhất tâm bất loạn. — Kinh A Di Đà'
};

const CHANTS = [
  { id: 'adida', name: 'A Di Đà Phật', text: 'A Di Đà Phật', benefit: B_ADIDA },
  { id: 'namo-adida', name: 'Nam Mô A Di Đà Phật', text: 'Nam Mô A Di Đà Phật', benefit: B_ADIDA },
  { id: 'omani', name: 'Lục tự đại minh chú', text: 'Om Mani Padme Hum', source: 'https://fpmt.org/',
    benefit: { title: 'Lục tự đại minh chú · Theo truyền thống Tây Tạng', text: 'Theo lời giảng trong truyền thống Phật giáo Tây Tạng, trì sáu âm của Quán Thế Âm với động cơ thanh tịnh có công đức thanh lọc nghiệp bất thiện và tích lũy phước. Pháp tu gắn với lòng bi mẫn và buông chấp vào lợi danh.' } },
  { id: 'langnghiem-s', name: 'Tâm chú Lăng Nghiêm · ngắn', text: 'Tát đát đa bát đát la', source: 'https://thuvienhoasen.org/',
    benefit: { title: 'Hộ trì và phát trí tuệ', text: 'Quyển 6 Kinh Lăng Nghiêm nói đến sự hộ trì người tu, giúp thành tựu tâm vô úy và trí tuệ vượt khỏi mê lầm. Trong mạch kinh, trì chú đi cùng giữ giới và tu định.', note: 'Đoạn dẫn nói về toàn chú Lăng Nghiêm; chưa có căn cứ để đồng nhất công đức của bản rút gọn với toàn chú.' } },
  { id: 'langnghiem-l', name: 'Tâm chú Lăng Nghiêm · dài', text: 'Đát điệt tha. Án, A na lệ. Tỳ xá đề. Bệ ra. Bạt xà ra. Đà rị. Bàn đà bàn đà nể. Bạt xà ra bàng ni phấn. Hổ hồng đô lô ung phấn. Ta bà ha.', source: 'https://thuvienhoasen.org/',
    benefit: { title: 'Hộ trì và phát trí tuệ', text: 'Quyển 6 Kinh Lăng Nghiêm nói đến sự hộ trì người tu, giúp thành tựu tâm vô úy và trí tuệ vượt khỏi mê lầm. Trong mạch kinh, trì chú đi cùng giữ giới và tu định.' } },
  { id: 'duocsu-p', name: 'Chú Dược Sư · phiên âm Phạn', text: 'Tadyathā Oṃ Bhaiṣajye Bhaiṣajye Mahā-Bhaiṣajye Raja Samudgate Svāhā', source: 'https://thuvienhoasen.org/',
    benefit: { title: 'Cầu an và tiêu trừ nghiệp chướng', text: 'Trong truyền thống Dược Sư, người thân đọc tụng để cầu an cho người bệnh. Chính kinh cũng cảnh báo việc thiếu thuốc và thiếu người chăm sóc. Hãy tiếp tục điều trị và chăm sóc y tế.' } },
  { id: 'duocsu-h', name: 'Tâm chú Dược Sư · Hán Việt', text: 'Đát diệt tha, án bệ sái thệ, bệ sái thệ, bệ sái xã, tam một yết đế sa ha', source: 'https://thuvienhoasen.org/',
    benefit: { title: 'Cầu an và tiêu trừ nghiệp chướng', text: 'Trong truyền thống Dược Sư, người thân đọc tụng để cầu an cho người bệnh. Hãy tiếp tục điều trị và chăm sóc y tế song song với việc tụng niệm.' } },
  { id: 'batnha', name: 'Bát Nhã Tâm Chú', text: 'Gate gate pāragate pārasaṃgate bodhi svāhā', source: 'https://thuvienhoasen.org/',
    benefit: { title: 'Vượt khổ và sợ hãi', text: 'Tâm Kinh dạy rằng nhờ y Bát Nhã Ba La Mật Đa, tâm không chướng ngại, không sợ hãi, xa lìa mộng tưởng điên đảo.', quote: 'Cố tri Bát Nhã Ba La Mật Đa, thị đại thần chú, thị đại minh chú, thị vô thượng chú, thị vô đẳng đẳng chú, năng trừ nhất thiết khổ, chân thật bất hư. — Bát Nhã Tâm Kinh' } },
  { id: 'quanam', name: 'Quán Thế Âm Bồ Tát', text: 'Nam Mô Quán Thế Âm Bồ Tát',
    benefit: { title: 'Phẩm Phổ Môn', text: 'Phẩm Phổ Môn (Kinh Pháp Hoa, phẩm 25) dạy rằng chúng sinh gặp khổ não, nhất tâm xưng danh Quán Thế Âm Bồ Tát thì Bồ Tát tầm thanh cứu khổ, nuôi lớn lòng từ bi.' } },
  { id: 'diatang', name: 'Địa Tạng Vương Bồ Tát', text: 'Nam Mô Địa Tạng Vương Bồ Tát',
    benefit: { title: 'Niệm danh hiệu Địa Tạng', text: 'Kinh Địa Tạng (phẩm 12) nói về lợi ích của việc chiêm lễ, xưng niệm danh hiệu Bồ Tát Địa Tạng, gắn với hạnh hiếu và nguyện cứu độ chúng sinh.' } },
  { id: 'duocsu-phat', name: 'Phật Dược Sư', text: 'Nam Mô Dược Sư Lưu Ly Quang Vương Phật',
    benefit: { title: 'Cầu an và tiêu trừ nghiệp chướng', text: 'Mười hai đại nguyện của Phật Dược Sư hướng đến chữa lành thân tâm chúng sinh. Hãy tiếp tục điều trị và chăm sóc y tế song song với việc tụng niệm.' } },
  { id: 'thichca', name: 'Phật Thích Ca', text: 'Nam Mô Bổn Sư Thích Ca Mâu Ni Phật',
    benefit: { title: 'Tưởng niệm công đức Phật', text: 'Kinh Tăng Chi dạy pháp niệm Phật (Buddhānussati): khi tưởng nhớ các đức tính của Như Lai, tâm không bị tham, sân, si chi phối, trở nên ngay thẳng và an tịnh.' } },
  { id: 'vangsan-h', name: 'Chú Vãng Sanh · Hán Việt', text: 'Nam mô a di đa bà dạ. Đa tha dà đa dạ. Đa điệt dạ tha. A di rị đô bà tỳ. A di rị đa, tất đam bà tỳ. A di rị đa, tỳ ca lan đế. A di rị đa, tỳ ca lan đa. Dà di nị, dà dà na. Chỉ đa ca lệ, ta bà ha.',
    benefit: { title: 'Bạt Nhất Thiết Nghiệp Chướng · Vãng Sanh Tịnh Độ', text: 'Chú Vãng Sanh (tên đầy đủ là Bạt Nhất Thiết Nghiệp Chướng Căn Bản Đắc Sinh Tịnh Độ Đà-la-ni) thuộc truyền thống Tịnh Độ. Trì tụng với tâm chí thành hướng về Phật A Di Đà để tiêu trừ nghiệp chướng căn bản, tâm được an ổn và kết duyên vãng sinh Tịnh Độ.', quote: 'Nếu có thiện nam tử, thiện nữ nhân nào thọ trì chú này, thường được Phật A Di Đà hộ niệm, hiện tiền tâm an lạc, lâm chung được vãng sinh. — Nghi thức Tịnh Độ' } },
  { id: 'vangsan-p', name: 'Chú Vãng Sanh · Phiên âm Phạn', text: 'Namo amitābhāya tathāgatāya tadyathā amṛtodbhave amṛta-siddhambhave amṛta-vikrānte amṛta-vikrānta gāmine gagana kīrtikare svāhā',
    benefit: { title: 'Bạt Nhất Thiết Nghiệp Chướng · Vãng Sanh Tịnh Độ', text: 'Bản phiên âm Phạn ngữ (Sukhāvatīvyūha-dhāraṇī) của Chú Vãng Sanh. Trì tụng kết hợp với giữ giới, phát nguyện và niệm danh hiệu Phật A Di Đà.' } }
];

const RESEARCH = 'Một tổng quan năm 2022 ghi nhận mức giảm lo âu và căng thẳng từ nhỏ đến vừa ở người thực hành thiền dùng câu niệm. Bằng chứng còn hạn chế; nghiên cứu không xác nhận hiệu quả riêng của từng chú hay của việc gõ trên web.';

const BOOKS = [
  { id: 'tamkinh', name: 'Bát Nhã Tâm Kinh', sub: 'Hán Việt · 11 dòng', lines: [
    'Quán Tự Tại Bồ Tát hành thâm Bát Nhã Ba La Mật Đa thời, chiếu kiến ngũ uẩn giai không, độ nhất thiết khổ ách.',
    'Xá Lợi Tử, sắc bất dị không, không bất dị sắc, sắc tức thị không, không tức thị sắc, thọ tưởng hành thức diệc phục như thị.',
    'Xá Lợi Tử, thị chư pháp không tướng, bất sanh bất diệt, bất cấu bất tịnh, bất tăng bất giảm.',
    'Thị cố không trung vô sắc, vô thọ tưởng hành thức, vô nhãn nhĩ tỷ thiệt thân ý, vô sắc thanh hương vị xúc pháp, vô nhãn giới nãi chí vô ý thức giới.',
    'Vô vô minh diệc vô vô minh tận, nãi chí vô lão tử, diệc vô lão tử tận.',
    'Vô khổ, tập, diệt, đạo, vô trí diệc vô đắc, dĩ vô sở đắc cố.',
    'Bồ Đề Tát Đỏa y Bát Nhã Ba La Mật Đa cố, tâm vô quái ngại, vô quái ngại cố, vô hữu khủng bố, viễn ly điên đảo mộng tưởng, cứu cánh Niết Bàn.',
    'Tam thế chư Phật, y Bát Nhã Ba La Mật Đa cố, đắc A Nậu Đa La Tam Miệu Tam Bồ Đề.',
    'Cố tri Bát Nhã Ba La Mật Đa, thị đại thần chú, thị đại minh chú, thị vô thượng chú, thị vô đẳng đẳng chú, năng trừ nhất thiết khổ, chân thật bất hư.',
    'Cố thuyết Bát Nhã Ba La Mật Đa chú, tức thuyết chú viết:',
    'Yết đế yết đế, ba la yết đế, ba la tăng yết đế, bồ đề tát bà ha.'
  ]},
  { id: 'khaikinh', name: 'Kệ Khai Kinh', sub: 'Bài kệ mở đầu · 4 dòng', lines: [
    'Vô thượng thậm thâm vi diệu pháp',
    'Bá thiên vạn kiếp nan tao ngộ',
    'Ngã kim kiến văn đắc thọ trì',
    'Nguyện giải Như Lai chân thật nghĩa'
  ]},
  { id: 'quyy', name: 'Tam Tự Quy Y', sub: 'Nghi thức · 3 dòng', lines: [
    'Tự quy y Phật, xin nguyện chúng sinh, thể theo đạo cả, phát lòng vô thượng.',
    'Tự quy y Pháp, xin nguyện chúng sinh, thấu rõ kinh tạng, trí tuệ như biển.',
    'Tự quy y Tăng, xin nguyện chúng sinh, thống lý đại chúng, hết thảy không ngại.'
  ]},
  { id: 'hoihuong', name: 'Kệ Hồi Hướng', sub: 'Bài kệ kết thúc · 4 dòng', lines: [
    'Nguyện đem công đức này',
    'Hướng về khắp tất cả',
    'Đệ tử và chúng sinh',
    'Đều trọn thành Phật đạo'
  ]},
  { id: 'vangsan', name: 'Chú Vãng Sanh', sub: 'Tịnh Độ Thần Chú · 9 dòng',
    explain: 'Chú Vãng Sanh (Bạt Nhất Thiết Nghiệp Chướng Căn Bản Đắc Sinh Tịnh Độ Đà-la-ni) do Ngài Cầu-na-bạt-đà-la dịch sang chữ Hán, thường được tụng trong các thời khóa Tịnh Độ và lễ cầu siêu.\n\nÝ nghĩa đại lược: Kính lễ Đức Vô Lượng Quang Như Lai (Nam mô a di đa bà dạ, đa tha dà đa dạ). Nguyện dòng nước cam lồ thanh tịnh sinh khởi (A di rị đô bà tỳ), thành tựu tự tại vô ngại (Tỳ ca lan đế, tỳ ca lan đa), công đức viên mãn lan tỏa khắp hư không (Dà dà na chỉ đa ca lệ ta bà ha).',
    lines: [
      'Nam mô a di đa bà dạ,',
      'Đa tha dà đa dạ,',
      'Đa điệt dạ tha.',
      'A di rị đô bà tỳ,',
      'A di rị đa, tất đam bà tỳ,',
      'A di rị đa, tỳ ca lan đế,',
      'A di rị đa, tỳ ca lan đa,',
      'Dà di nị, dà dà na,',
      'Chỉ đa ca lệ, ta bà ha.'
    ]}
];

const PRAYER = `Nguyện đem công đức lành hôm nay hồi hướng đến cha mẹ, thân quyến, những người còn hiện tiền và những người đã khuất.
Nguyện cho tất cả chúng sinh được an lành, lìa khổ đau, nuôi dưỡng từ bi và trí tuệ.
Nguyện con biết giữ gìn lời nói, ý nghĩ và việc làm, đem điều đã học thực hành trong đời sống hằng ngày.
Nam mô A Di Đà Phật.`;

const GOALS = [1, 2, 3, 5, 7, 10, 21, 49, 108];
