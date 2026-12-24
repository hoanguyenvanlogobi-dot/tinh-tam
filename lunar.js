// Lịch Âm Việt Nam (thuật toán Hồ Ngọc Đức, múi giờ GMT+7) & Lời Phật dạy mỗi ngày
(function (root) {
  const PI = Math.PI;
  const INT = Math.floor;

  function jdFromDate(dd, mm, yy) {
    const a = INT((14 - mm) / 12);
    const y = yy + 4800 - a;
    const m = mm + 12 * a - 3;
    let jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - INT(y / 100) + INT(y / 400) - 32045;
    if (jd < 2299161) jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - 32083;
    return jd;
  }

  function newMoon(k) {
    const T = k / 1236.85;
    const T2 = T * T, T3 = T2 * T, dr = PI / 180;
    let Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
    Jd1 += 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
    const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
    const Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
    const F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
    let C1 = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
    C1 -= 0.4068 * Math.sin(Mpr * dr) + 0.0161 * Math.sin(dr * 2 * Mpr);
    C1 -= 0.0004 * Math.sin(dr * 3 * Mpr);
    C1 += 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + Mpr));
    C1 -= 0.0074 * Math.sin(dr * (M - Mpr)) + 0.0004 * Math.sin(dr * (2 * F + M));
    C1 -= 0.0004 * Math.sin(dr * (2 * F - M)) - 0.0006 * Math.sin(dr * (2 * F + Mpr));
    C1 += 0.0010 * Math.sin(dr * (2 * F - Mpr)) + 0.0005 * Math.sin(dr * (2 * Mpr + M));
    const deltat = T < -11 ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3 : -0.000278 + 0.000265 * T + 0.000262 * T2;
    return Jd1 + C1 - deltat;
  }

  function getNewMoonDay(k, timeZone) {
    return INT(newMoon(k) + 0.5 + timeZone / 24);
  }

  function sunLongitude(jdn) {
    const T = (jdn - 2451545.0) / 36525;
    const T2 = T * T, dr = PI / 180;
    const M = 357.52910 + 35999.05030 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
    const L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
    let DL = (1.914600 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M);
    DL += (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.000290 * Math.sin(dr * 3 * M);
    let L = (L0 + DL) * dr;
    L -= PI * 2 * INT(L / (PI * 2));
    return L;
  }

  function getSunLongitude(dayNumber, timeZone) {
    return INT(sunLongitude(dayNumber - 0.5 - timeZone / 24) / PI * 6);
  }

  function getLunarMonth11(yy, timeZone) {
    const off = jdFromDate(31, 12, yy) - 2415021;
    const k = INT(off / 29.530588853);
    let nm = getNewMoonDay(k, timeZone);
    if (getSunLongitude(nm, timeZone) >= 9) nm = getNewMoonDay(k - 1, timeZone);
    return nm;
  }

  function getLeapMonthOffset(a11, timeZone) {
    const k = INT((a11 - 2415021.076998695) / 29.530588853 + 0.5);
    let last = 0, i = 1, arc = getSunLongitude(getNewMoonDay(k + i, timeZone), timeZone);
    do { last = arc; i++; arc = getSunLongitude(getNewMoonDay(k + i, timeZone), timeZone); }
    while (arc !== last && i < 14);
    return i - 1;
  }

  function solarToLunar(dd, mm, yy, timeZone = 7) {
    const dayNumber = jdFromDate(dd, mm, yy);
    const k = INT((dayNumber - 2415021.076998695) / 29.530588853);
    let monthStart = getNewMoonDay(k + 1, timeZone);
    if (monthStart > dayNumber) monthStart = getNewMoonDay(k, timeZone);
    let a11 = getLunarMonth11(yy, timeZone), b11 = a11, lunarYear;
    if (a11 >= monthStart) { lunarYear = yy; a11 = getLunarMonth11(yy - 1, timeZone); }
    else { lunarYear = yy + 1; b11 = getLunarMonth11(yy + 1, timeZone); }
    const lunarDay = dayNumber - monthStart + 1;
    const diff = INT((monthStart - a11) / 29);
    let lunarLeap = 0, lunarMonth = diff + 11;
    if (b11 - a11 > 365) {
      const leapMonthDiff = getLeapMonthOffset(a11, timeZone);
      if (diff >= leapMonthDiff) {
        lunarMonth = diff + 10;
        if (diff === leapMonthDiff) lunarLeap = 1;
      }
    }
    if (lunarMonth > 12) lunarMonth -= 12;
    if (lunarMonth >= 11 && diff < 4) lunarYear -= 1;
    return { day: lunarDay, month: lunarMonth, year: lunarYear, leap: lunarLeap };
  }

  const CAN = ['Canh', 'Tân', 'Nhâm', 'Quý', 'Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ'];
  const CHI = ['Thân', 'Dậu', 'Tuất', 'Hợi', 'Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi'];
  const canChiYear = y => CAN[y % 10] + ' ' + CHI[y % 12];

  const HOLIDAYS = {
    '1/1': { label: 'Mùng 1 Tết Nguyên Đán', vk: 'mung-1-tet' },
    '2/1': { label: 'Mùng 2 Tết Nguyên Đán', vk: 'mung-2-tet' },
    '3/1': { label: 'Mùng 3 Tết · Lễ Hóa Vàng', vk: 'mung-3-tet' },
    '15/1': { label: 'Rằm tháng Giêng (Thượng Nguyên)', vk: 'ram-thang-gieng' },
    '19/2': { label: 'Vía Đức Quán Thế Âm Bồ Tát Đản sanh', vk: 'ram-mung1-tam-bao' },
    '15/4': { label: 'Đại lễ Phật Đản (Vesak)', vk: 'phat-dan' },
    '19/6': { label: 'Vía Đức Quán Thế Âm Bồ Tát Thành đạo', vk: 'ram-mung1-tam-bao' },
    '15/7': { label: 'Đại lễ Vu Lan Báo Hiếu (Rằm tháng 7)', vk: 'vu-lan' },
    '30/7': { label: 'Vía Đức Địa Tạng Vương Bồ Tát', vk: 'ram-mung1-tam-bao' },
    '19/9': { label: 'Vía Đức Quán Thế Âm Bồ Tát Xuất gia', vk: 'ram-mung1-tam-bao' },
    '30/9': { label: 'Vía Đức Phật Dược Sư', vk: 'ram-mung1-tam-bao' },
    '17/11': { label: 'Vía Đức Phật A Di Đà', vk: 'ram-mung1-tam-bao' },
    '8/12': { label: 'Lễ Đức Phật Thích Ca Thành Đạo', vk: 'ram-mung1-tam-bao' },
    '23/12': { label: 'Lễ Ông Công Ông Táo chầu Trời', vk: 'ong-tao' },
    '30/12': { label: 'Lễ Tất Niên · Giao Thừa', vk: 'tat-nien' }
  };

  function getLunarEvent(l) {
    if (l.leap) return null;
    const key = `${l.day}/${l.month}`;
    if (HOLIDAYS[key]) return HOLIDAYS[key];
    if (l.day === 1) return { label: `Ngày Mùng 1 tháng ${l.month} Âm lịch`, vk: 'ram-mung1-gia-tien' };
    if (l.day === 15) return { label: `Ngày Rằm tháng ${l.month} Âm lịch`, vk: 'ram-mung1-gia-tien' };
    return null;
  }

  function getLunarSummary(date = new Date()) {
    const l = solarToLunar(date.getDate(), date.getMonth() + 1, date.getFullYear(), 7);
    const ev = getLunarEvent(l);
    let nextLabel = '';
    if (!ev) {
      for (let i = 1; i <= 20; i++) {
        const d2 = new Date(date.getFullYear(), date.getMonth(), date.getDate() + i);
        const l2 = solarToLunar(d2.getDate(), d2.getMonth() + 1, d2.getFullYear(), 7);
        if (!l2.leap && (l2.day === 1 || l2.day === 15)) {
          nextLabel = `Còn ${i} ngày tới ${l2.day === 1 ? 'Mùng 1' : 'ngày Rằm'} (${l2.day}/${l2.month} ÂL)`;
          break;
        }
      }
    }
    return {
      lunar: l,
      yearName: canChiYear(l.year),
      dateText: `${l.day}/${l.month}${l.leap ? ' (Nhuận)' : ''} Âm lịch · Năm ${canChiYear(l.year)}`,
      event: ev,
      nextLabel
    };
  }

  // 31 câu Kinh Pháp Cú chọn lọc (bản dịch Hòa thượng Thích Minh Châu)
  const DAILY_DHARMA = [
    { q: 'Ý dẫn đầu các pháp,\nÝ làm chủ, ý tạo;\nNếu với ý thanh tịnh,\nNói lên hay hành động,\nAn lạc bước theo sau,\nNhư bóng, không rời hình.', m: 'Mọi lời nói và hành động xuất phát từ tâm trong sáng đều tự nhiên đem lại bình an.', s: 'Phẩm Song Yếu (Kệ 2)', p: 0 },
    { q: 'Với hận diệt hận thù,\nĐời này không có được.\nKhông hận diệt hận thù,\nLà định luật ngàn thu.', m: 'Chỉ có lòng bao dung và từ bi mới hóa giải được oán kết.', s: 'Phẩm Song Yếu (Kệ 5)', p: 0 },
    { q: 'Không phóng dật, đường sống,\nPhóng dật là đường chết.\nKhông phóng dật, không chết,\nPhóng dật như chết rồi.', m: 'Sống tỉnh thức trong từng việc nhỏ chính là giữ gìn sự sống đích thực.', s: 'Phẩm Không Phóng Dật (Kệ 21)', p: 1 },
    { q: 'Khó nắm giữ, khinh động,\nTheo các dục quay cuồng.\nLành thay, điều phục tâm;\nTâm điều, an lạc đến.', m: 'Hạnh phúc không ở việc chạy theo bên ngoài mà ở khả năng làm chủ tâm mình.', s: 'Phẩm Tâm (Kệ 35)', p: 2 },
    { q: 'Như ong đến với hoa,\nKhông hại sắc và hương,\nChe chở hoa, lấy nhụy.\nBậc Thánh đi vào làng.', m: 'Sống giữa đời biết thu nhận điều thiện lành mà không làm tổn thương ai.', s: 'Phẩm Hoa (Kệ 49)', p: 3 },
    { q: 'Không nên nhìn lỗi người,\nNgười làm hay không làm.\nNên nhìn tự chính mình,\nCó làm hay không làm.', m: 'Bớt phán xét người khác để quay về soi sáng và sửa đổi chính mình.', s: 'Phẩm Hoa (Kệ 50)', p: 3 },
    { q: 'Hương các loại hoa thơm\nKhông ngược bay chiều gió,\nNhưng hương người đức hạnh\nNgược gió khắp tung bay.', m: 'Đức hạnh và sự chân thành có sức lan tỏa bền lâu hơn mọi danh lợi.', s: 'Phẩm Hoa (Kệ 54)', p: 3 },
    { q: 'Người ngu nghĩ mình ngu,\nNhờ vậy thành có trí.\nNgười ngu tưởng có trí,\nThật xứng gọi chí ngu.', m: 'Biết rõ giới hạn của bản thân là khởi đầu của trí tuệ.', s: 'Phẩm Ngu (Kệ 63)', p: 4 },
    { q: 'Nếu thấy bậc hiền trí,\nChỉ lỗi và khiển trách,\nNhư chỉ chỗ chôn vàng,\nHãy thân cận người trí!', m: 'Người dám nói lời thẳng thắn giúp mình sửa sai chính là quý nhân.', s: 'Phẩm Hiền Trí (Kệ 76)', p: 5 },
    { q: 'Như đá tảng kiên cố,\nKhông gió nào giao động,\nCũng vậy, giữa khen chê,\nNgười trí không giao động.', m: 'Giữ tâm vững vàng trước lời khen tiếng chê là bản lĩnh của người tu.', s: 'Phẩm Hiền Trí (Kệ 81)', p: 5 },
    { q: 'Như hồ nước sâu thẳm,\nTrong sáng, không khuấy đục,\nCũng vậy, nghe chánh pháp,\nNgười trí hưởng tịnh lạc.', m: 'Khi tâm lắng trong như mặt hồ yên ả, trí tuệ tự nhiên hiển lộ.', s: 'Phẩm Hiền Trí (Kệ 82)', p: 5 },
    { q: 'Dầu nói ngàn ngàn lời,\nNhưng không gì lợi ích,\nTốt hơn một câu nghĩa,\nNghe xong, được tịnh lạc.', m: 'Một lời chân thật giúp người bớt khổ quý hơn ngàn lời hoa mỹ.', s: 'Phẩm Ngàn (Kệ 100)', p: 7 },
    { q: 'Dầu tại bãi chiến trường\nThắng ngàn ngàn quân địch,\nTự thắng mình tốt hơn,\nThật chiến thắng tối thượng.', m: 'Chiến thắng lớn nhất là vượt qua sự nóng giận và ích kỷ của chính mình.', s: 'Phẩm Ngàn (Kệ 103)', p: 7 },
    { q: 'Dầu sống một trăm năm,\nÁc giới, không thiền định,\nTốt hơn sống một ngày,\nTrì giới, tu thiền định.', m: 'Giá trị của đời người không nằm ở sống lâu hay chóng, mà ở sống có chánh niệm.', s: 'Phẩm Ngàn (Kệ 110)', p: 7 },
    { q: 'Hãy gấp làm điều lành,\nNgăn tâm làm điều ác.\nAi chậm làm việc lành,\nÝ ưa thích việc ác.', m: 'Khi khởi tâm muốn làm việc thiện, hãy thực hiện ngay đừng chần chừ.', s: 'Phẩm Ác (Kệ 116)', p: 8 },
    { q: 'Chớ chê khinh thiện nhỏ,\nCho rằng “chưa đến mình”,\nNhư nước nhỏ từng giọt,\nRồi bình cũng đầy tràn.', m: 'Mỗi việc thiện nhỏ bé mỗi ngày sẽ tích tụ thành phước báu lớn lao.', s: 'Phẩm Ác (Kệ 122)', p: 8 },
    { q: 'Mọi người sợ hình phạt,\nMọi người sợ tử vong.\nLấy mình làm ví dụ,\nKhông giết, không bảo giết.', m: 'Biết quý trọng mạng sống của muôn loài như chính bản thân mình.', s: 'Phẩm Hình Phạt (Kệ 129)', p: 9 },
    { q: 'Chớ nói lời ác độc,\nNói ác, bị nói lại,\nKhổ thay lời phẫn nộ,\nĐao trượng phản chạm người.', m: 'Lời nói hiền hòa mang lại bình yên; lời cay nghiệt chỉ chuốc thêm phiền não.', s: 'Phẩm Hình Phạt (Kệ 133)', p: 9 },
    { q: 'Hãy tự làm cho mình,\nNhư điều mình dạy người.\nKhéo tự điều, điều người,\nKhó thay tự điều phục!', m: 'Tự mình thực hành trước khi khuyên bảo người khác là đức độ chân thực.', s: 'Phẩm Tự Ngã (Kệ 159)', p: 11 },
    { q: 'Tự mình y chỉ mình,\nNào có y chỉ khác.\nNhờ khéo điều phục mình,\nĐược y chỉ khó được.', m: 'Điểm tựa vững chắc nhất của mỗi người chính là tâm an ổn của bản thân.', s: 'Phẩm Tự Ngã (Kệ 160)', p: 11 },
    { q: 'Không làm mọi điều ác,\nThành tựu các hạnh lành,\nTâm ý giữ trong sạch,\nChính lời chư Phật dạy.', m: 'Ba câu tóm tắt toàn bộ tinh hoa thực hành của đạo Phật.', s: 'Phẩm Phật Đà (Kệ 183)', p: 13 },
    { q: 'Sống không có hận thù,\nGiữa những người thù hận,\nGiữa những người thù hận,\nTa sống không hận thù.', m: 'Giữ lòng từ bi ngay cả khi xung quanh còn nhiều bất hòa.', s: 'Phẩm An Lạc (Kệ 197)', p: 14 },
    { q: 'Không bệnh là lợi nhất,\nBiết đủ là giàu nhất,\nThành tín bạn thân nhất,\nNiết-bàn lạc tối thượng.', m: 'Sức khỏe, sự biết đủ và lòng chân thành là ba tài sản quý giá nhất.', s: 'Phẩm An Lạc (Kệ 204)', p: 14 },
    { q: 'Lấy không giận thắng giận,\nLấy thiện thắng không thiện,\nLấy thí thắng xan tham,\nLấy chơn thắng hư ngụy.', m: 'Dùng sự điềm tĩnh, tử tế, rộng lượng và chân thật để chuyển hóa nghịch cảnh.', s: 'Phẩm Phẫn Nộ (Kệ 223)', p: 16 },
    { q: 'Dễ thấy lỗi của người,\nLỗi mình thấy mới khó;\nLỗi người ta phanh phui,\nLỗi mình ta che đậy.', m: 'Thường xuyên tự xét mình giúp ta bớt cố chấp và trưởng thành hơn mỗi ngày.', s: 'Phẩm Cấu Uế (Kệ 252)', p: 17 },
    { q: 'Không phải chỉ nói nhiều,\nMới xứng danh bậc trí.\nAn ổn, không oán sợ,\nThật đáng gọi bậc trí.', m: 'Người có trí là người sống điềm tĩnh, không gây hại và không gieo sợ hãi cho ai.', s: 'Phẩm Pháp Trụ (Kệ 258)', p: 18 },
    { q: 'Vững bước trên đường Chánh,\nKhông tham, không sân hận,\nTâm an định sáng ngời,\nChính là người tỉnh thức.', m: 'Mỗi bước đi trong chánh niệm giúp tâm sáng suốt và bớt lo âu.', s: 'Phẩm Đạo (Kệ 273)', p: 19 },
    { q: 'Như hoa sen trong bùn,\nVẫn vươn lên tinh khiết,\nNgười biết sống tỉnh giác,\nGiữa đời vẫn thanh cao.', m: 'Hoàn cảnh khó khăn không thể làm vẩn đục một tâm hồn biết hướng thiện.', s: 'Phẩm Hoa (Kệ 58–59)', p: 3 },
    { q: 'Pháp thí thắng mọi thí,\nPháp vị thắng mọi vị,\nPháp hỷ thắng mọi hỷ,\nÁi diệt thắng mọi khổ.', m: 'Chia sẻ lời lành và sự hiểu biết đúng đắn là món quà quý giá nhất.', s: 'Phẩm Ái (Kệ 354)', p: 23 },
    { q: 'Nên khéo hộ trì thân,\nKhéo hộ trì lời nói,\nKhéo hộ trì tâm ý,\nThường tự chế thân tâm.', m: 'Giữ gìn thân – khẩu – ý trong sạch mỗi ngày là nền tảng của phước đức.', s: 'Phẩm Tỳ-kheo (Kệ 361)', p: 24 },
    { q: 'Niệm Phật với nhất tâm,\nBuông xả mọi lo âu,\nHướng về ánh sáng lành,\nAn vui ngay hiện tại.', m: 'Một niệm bình an ngay lúc này chính là khởi đầu của Tịnh Độ.', s: 'Tâm niệm Tịnh Độ', p: 0 }
  ];

  function getDailyDharma(date = new Date()) {
    const start = new Date(date.getFullYear(), 0, 0);
    const dayOfYear = Math.floor((date - start) / 86400000);
    return DAILY_DHARMA[dayOfYear % DAILY_DHARMA.length];
  }

  root.LUNAR = { solarToLunar, canChiYear, getLunarEvent, getLunarSummary, getDailyDharma };
})(window);
