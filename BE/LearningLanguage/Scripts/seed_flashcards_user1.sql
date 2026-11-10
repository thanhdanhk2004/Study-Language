-- Seed test data: 3 flashcard sets x 50 English words for UserId = 1
-- Run: sqlcmd -S "localhost\SQLEXPRESS" -E -C -d LanguageLearningDB -f 65001 -i seed_flashcards_user1.sql
-- Re-runnable: a set is skipped if UserId 1 already has a set with the same name.
SET NOCOUNT ON;
SET XACT_ABORT ON;
BEGIN TRAN;

-- Languages (IDs match SPEECH_LANG_BY_LANGUAGE_ID in FE: 1 en-US, 2 ja-JP, 3 zh-CN)
IF NOT EXISTS (SELECT 1 FROM [Language])
BEGIN
    SET IDENTITY_INSERT [Language] ON;
    INSERT INTO [Language] (LanguageID, Name) VALUES (1, N'English'), (2, N'Japanese'), (3, N'Chinese');
    SET IDENTITY_INSERT [Language] OFF;
END

DECLARE @userId INT = 1;
DECLARE @langId INT = 1;
DECLARE @setId INT;

------------------------------------------------------------
-- SET 1: IELTS Academic Vocabulary
------------------------------------------------------------
IF NOT EXISTS (SELECT 1 FROM FlashcardSet WHERE UserId = @userId AND FlashcardSetName = N'IELTS Academic Vocabulary')
BEGIN
    INSERT INTO FlashcardSet (FlashcardSetName, FlashcardSetDescription, LanguageID, UserId, StatusFlashcard)
    VALUES (N'IELTS Academic Vocabulary', N'50 từ vựng học thuật thường gặp trong IELTS Reading & Writing', @langId, @userId, 1);
    SET @setId = SCOPE_IDENTITY();

    INSERT INTO Flashcard (Vobcabulary, Mean, Example, FlashcardSetId, StatusFlashcard)
    SELECT v, m, e, @setId, 1 FROM (VALUES
    (N'abandon', N'từ bỏ, bỏ rơi', N'They had to abandon the project due to a lack of funding.'),
    (N'abundant', N'dồi dào, phong phú', N'The region has abundant natural resources.'),
    (N'accelerate', N'tăng tốc, thúc đẩy', N'Technology has accelerated the pace of change.'),
    (N'accommodate', N'cung cấp chỗ ở; đáp ứng', N'The new stadium can accommodate 60,000 people.'),
    (N'accumulate', N'tích lũy', N'Dust accumulates quickly in empty rooms.'),
    (N'accurate', N'chính xác', N'The report gives an accurate picture of the situation.'),
    (N'acknowledge', N'thừa nhận', N'He acknowledged that he had made a mistake.'),
    (N'acquire', N'đạt được, thu được', N'Children acquire language skills very quickly.'),
    (N'adapt', N'thích nghi', N'Animals must adapt to survive in harsh environments.'),
    (N'adequate', N'đầy đủ, thỏa đáng', N'Many people still lack adequate healthcare.'),
    (N'advocate', N'ủng hộ, tán thành', N'She advocates stricter laws on pollution.'),
    (N'allocate', N'phân bổ', N'The government allocated more money to education.'),
    (N'ambiguous', N'mơ hồ, không rõ ràng', N'The wording of the contract is ambiguous.'),
    (N'analyze', N'phân tích', N'Scientists analyzed the data from the experiment.'),
    (N'anticipate', N'dự đoán, lường trước', N'We do not anticipate any major problems.'),
    (N'apparent', N'rõ ràng, hiển nhiên', N'It soon became apparent that the plan would fail.'),
    (N'approach', N'cách tiếp cận; tiếp cận', N'We need a new approach to this problem.'),
    (N'assess', N'đánh giá', N'Teachers assess students through regular tests.'),
    (N'assume', N'cho rằng, giả định', N'Do not assume that everyone agrees with you.'),
    (N'attain', N'đạt được', N'She attained the highest score in the class.'),
    (N'beneficial', N'có lợi', N'Regular exercise is beneficial to your health.'),
    (N'coherent', N'mạch lạc, chặt chẽ', N'Your essay should present a coherent argument.'),
    (N'coincide', N'trùng khớp, xảy ra cùng lúc', N'The festival coincides with the school holidays.'),
    (N'compensate', N'bồi thường, bù đắp', N'The company compensated workers for the injury.'),
    (N'comprehensive', N'toàn diện', N'The book offers a comprehensive guide to grammar.'),
    (N'conceive', N'hình dung, nghĩ ra', N'It is hard to conceive of a world without the internet.'),
    (N'consecutive', N'liên tiếp', N'It rained for five consecutive days.'),
    (N'consequence', N'hậu quả, kết quả', N'Climate change has serious consequences for farming.'),
    (N'considerable', N'đáng kể', N'The project required a considerable amount of time.'),
    (N'constrain', N'hạn chế, kiềm chế', N'Growth is constrained by a lack of skilled workers.'),
    (N'contemporary', N'đương đại, cùng thời', N'The museum displays contemporary art.'),
    (N'contradict', N'mâu thuẫn, phủ nhận', N'The new evidence contradicts earlier findings.'),
    (N'controversy', N'sự tranh cãi', N'The decision caused a lot of controversy.'),
    (N'crucial', N'cốt yếu, quan trọng', N'Sleep is crucial for good memory.'),
    (N'decline', N'suy giảm; từ chối', N'The number of birds has declined sharply.'),
    (N'deduce', N'suy luận, suy ra', N'From the evidence, we can deduce what happened.'),
    (N'demonstrate', N'chứng minh, thể hiện', N'The study demonstrates a link between diet and health.'),
    (N'derive', N'bắt nguồn, thu được', N'Many English words are derived from Latin.'),
    (N'diminish', N'giảm bớt', N'The pain diminished after a few hours.'),
    (N'distinct', N'riêng biệt, khác biệt', N'There are two distinct types of the disease.'),
    (N'diverse', N'đa dạng', N'The city has a diverse population.'),
    (N'eliminate', N'loại bỏ', N'The new system eliminates the need for paper forms.'),
    (N'emerge', N'nổi lên, xuất hiện', N'New problems emerged during the testing phase.'),
    (N'emphasize', N'nhấn mạnh', N'The teacher emphasized the importance of practice.'),
    (N'enhance', N'nâng cao, cải thiện', N'Good lighting can enhance the look of a room.'),
    (N'evaluate', N'đánh giá', N'We need to evaluate the results carefully.'),
    (N'evident', N'rõ ràng', N'It was evident that she was very tired.'),
    (N'exploit', N'khai thác; lợi dụng', N'The company was accused of exploiting its workers.'),
    (N'facilitate', N'tạo điều kiện, làm dễ dàng', N'The new road will facilitate trade between the towns.'),
    (N'fluctuate', N'dao động, biến động', N'Oil prices fluctuate from month to month.')
    ) AS t(v, m, e);
END

------------------------------------------------------------
-- SET 2: Business English
------------------------------------------------------------
IF NOT EXISTS (SELECT 1 FROM FlashcardSet WHERE UserId = @userId AND FlashcardSetName = N'Business English')
BEGIN
    INSERT INTO FlashcardSet (FlashcardSetName, FlashcardSetDescription, LanguageID, UserId, StatusFlashcard)
    VALUES (N'Business English', N'50 từ vựng tiếng Anh thương mại dùng trong công sở và kinh doanh', @langId, @userId, 1);
    SET @setId = SCOPE_IDENTITY();

    INSERT INTO Flashcard (Vobcabulary, Mean, Example, FlashcardSetId, StatusFlashcard)
    SELECT v, m, e, @setId, 1 FROM (VALUES
    (N'agenda', N'chương trình nghị sự', N'The first item on the agenda is the budget.'),
    (N'asset', N'tài sản', N'Our employees are our greatest asset.'),
    (N'budget', N'ngân sách', N'We need to stay within the marketing budget.'),
    (N'candidate', N'ứng viên', N'We interviewed five candidates for the job.'),
    (N'colleague', N'đồng nghiệp', N'I had lunch with a colleague from accounting.'),
    (N'commission', N'tiền hoa hồng', N'Sales staff earn a 5% commission on each sale.'),
    (N'competitor', N'đối thủ cạnh tranh', N'Our main competitor has lowered its prices.'),
    (N'contract', N'hợp đồng', N'Please read the contract before you sign it.'),
    (N'deadline', N'hạn chót', N'The deadline for the report is Friday.'),
    (N'delegate', N'ủy quyền, giao việc', N'A good manager knows how to delegate tasks.'),
    (N'dividend', N'cổ tức', N'The company paid a large dividend this year.'),
    (N'efficiency', N'hiệu suất, hiệu quả', N'The new software improved office efficiency.'),
    (N'entrepreneur', N'doanh nhân, người khởi nghiệp', N'She is a young entrepreneur who runs three cafes.'),
    (N'expenditure', N'chi tiêu, khoản chi', N'We must reduce our expenditure on travel.'),
    (N'forecast', N'dự báo', N'The sales forecast for next year looks positive.'),
    (N'franchise', N'nhượng quyền thương mại', N'He bought a franchise of a famous coffee chain.'),
    (N'headquarters', N'trụ sở chính', N'The company headquarters is in Singapore.'),
    (N'incentive', N'sự khuyến khích, ưu đãi', N'Bonuses are an incentive for staff to work harder.'),
    (N'invoice', N'hóa đơn', N'We will send you the invoice by email.'),
    (N'liability', N'trách nhiệm pháp lý; khoản nợ', N'The company accepted liability for the accident.'),
    (N'merger', N'sự sáp nhập', N'The merger created the largest bank in the country.'),
    (N'negotiate', N'đàm phán', N'We negotiated a better price with the supplier.'),
    (N'outsource', N'thuê ngoài', N'Many firms outsource their customer service.'),
    (N'overhead', N'chi phí chung', N'Moving to a smaller office cut our overheads.'),
    (N'partnership', N'quan hệ đối tác', N'The two companies formed a partnership last year.'),
    (N'payroll', N'bảng lương', N'There are 200 people on the payroll.'),
    (N'profit', N'lợi nhuận', N'The business made a profit in its first year.'),
    (N'promotion', N'sự thăng chức; khuyến mãi', N'She got a promotion to senior manager.'),
    (N'proposal', N'đề xuất', N'The client accepted our proposal.'),
    (N'quarterly', N'hằng quý', N'The quarterly report will be published next week.'),
    (N'recruit', N'tuyển dụng', N'We plan to recruit ten new engineers.'),
    (N'refund', N'hoàn tiền', N'You can get a full refund within 30 days.'),
    (N'revenue', N'doanh thu', N'Online sales now make up half of our revenue.'),
    (N'salary', N'lương', N'The job offers a competitive salary.'),
    (N'shareholder', N'cổ đông', N'The shareholders voted for the new board.'),
    (N'sponsor', N'nhà tài trợ; tài trợ', N'A bank agreed to sponsor the event.'),
    (N'stakeholder', N'bên liên quan', N'We must consider the views of all stakeholders.'),
    (N'strategy', N'chiến lược', N'The company needs a clear marketing strategy.'),
    (N'subsidiary', N'công ty con', N'The firm has subsidiaries in five countries.'),
    (N'supplier', N'nhà cung cấp', N'We changed suppliers to reduce costs.'),
    (N'target', N'mục tiêu, chỉ tiêu', N'The team reached its sales target early.'),
    (N'turnover', N'doanh số; tỷ lệ nghỉ việc', N'The company has an annual turnover of $5 million.'),
    (N'warranty', N'bảo hành', N'The laptop comes with a two-year warranty.'),
    (N'wholesale', N'bán buôn, bán sỉ', N'We buy our products at wholesale prices.'),
    (N'workload', N'khối lượng công việc', N'My workload has doubled this month.'),
    (N'appraisal', N'đánh giá năng lực', N'Staff have an annual performance appraisal.'),
    (N'benchmark', N'tiêu chuẩn so sánh', N'This product sets a new benchmark for quality.'),
    (N'brainstorm', N'động não, nêu ý tưởng', N'Let us brainstorm some ideas for the campaign.'),
    (N'collaborate', N'hợp tác', N'The two teams collaborated on the project.'),
    (N'retail', N'bán lẻ', N'She has worked in retail for ten years.')
    ) AS t(v, m, e);
END

------------------------------------------------------------
-- SET 3: Travel & Daily Life
------------------------------------------------------------
IF NOT EXISTS (SELECT 1 FROM FlashcardSet WHERE UserId = @userId AND FlashcardSetName = N'Travel & Daily Life')
BEGIN
    INSERT INTO FlashcardSet (FlashcardSetName, FlashcardSetDescription, LanguageID, UserId, StatusFlashcard)
    VALUES (N'Travel & Daily Life', N'50 từ vựng thông dụng khi đi du lịch và giao tiếp hằng ngày', @langId, @userId, 1);
    SET @setId = SCOPE_IDENTITY();

    INSERT INTO Flashcard (Vobcabulary, Mean, Example, FlashcardSetId, StatusFlashcard)
    SELECT v, m, e, @setId, 1 FROM (VALUES
    (N'accommodation', N'chỗ ở', N'The price includes flights and accommodation.'),
    (N'airport', N'sân bay', N'We arrived at the airport two hours early.'),
    (N'baggage', N'hành lý', N'Please collect your baggage from belt number 3.'),
    (N'boarding pass', N'thẻ lên máy bay', N'Show your boarding pass at the gate.'),
    (N'booking', N'sự đặt chỗ', N'I made a booking for two nights.'),
    (N'check-in', N'làm thủ tục nhận phòng / lên máy bay', N'Check-in opens three hours before the flight.'),
    (N'currency', N'tiền tệ', N'The local currency is the Thai baht.'),
    (N'customs', N'hải quan', N'We went through customs quickly.'),
    (N'departure', N'sự khởi hành', N'Our departure was delayed by fog.'),
    (N'destination', N'điểm đến', N'Da Nang is a popular tourist destination.'),
    (N'itinerary', N'lịch trình', N'Our itinerary includes three cities in five days.'),
    (N'journey', N'chuyến đi, hành trình', N'The train journey took about six hours.'),
    (N'landmark', N'địa danh, công trình nổi tiếng', N'The Eiffel Tower is a famous landmark.'),
    (N'luggage', N'hành lý', N'Do not leave your luggage unattended.'),
    (N'passport', N'hộ chiếu', N'Your passport must be valid for six months.'),
    (N'reservation', N'sự đặt trước', N'I have a reservation under the name Nguyen.'),
    (N'round trip', N'khứ hồi', N'A round trip ticket is cheaper than two singles.'),
    (N'sightseeing', N'tham quan', N'We spent the afternoon sightseeing in the old town.'),
    (N'souvenir', N'quà lưu niệm', N'I bought a small souvenir for my sister.'),
    (N'tourist', N'khách du lịch', N'The beach is full of tourists in summer.'),
    (N'visa', N'thị thực', N'You need a visa to enter the country.'),
    (N'delay', N'sự chậm trễ; trì hoãn', N'There is a two-hour delay on all flights.'),
    (N'arrival', N'sự đến nơi', N'Please call me on your arrival.'),
    (N'backpack', N'ba lô', N'He travelled around Asia with just a backpack.'),
    (N'cuisine', N'ẩm thực', N'Vietnamese cuisine is famous around the world.'),
    (N'excursion', N'chuyến tham quan ngắn', N'We went on an excursion to Ha Long Bay.'),
    (N'ferry', N'phà', N'We took the ferry to the island.'),
    (N'guidebook', N'sách hướng dẫn du lịch', N'The guidebook recommends this restaurant.'),
    (N'hostel', N'nhà nghỉ giá rẻ', N'Students often stay in hostels to save money.'),
    (N'jet lag', N'mệt mỏi do lệch múi giờ', N'I had terrible jet lag after the flight to London.'),
    (N'local', N'người địa phương; thuộc địa phương', N'Ask a local for the best place to eat.'),
    (N'map', N'bản đồ', N'Can you show me where we are on the map?'),
    (N'platform', N'sân ga', N'The train leaves from platform 4.'),
    (N'receipt', N'biên lai', N'Keep the receipt in case you need to return it.'),
    (N'schedule', N'lịch trình, thời gian biểu', N'The bus is running behind schedule.'),
    (N'suitcase', N'va li', N'My suitcase is too heavy to carry.'),
    (N'ticket', N'vé', N'I booked my ticket online.'),
    (N'timetable', N'bảng giờ tàu xe', N'Check the timetable for the last bus.'),
    (N'tip', N'tiền boa; mẹo', N'It is common to leave a tip in restaurants here.'),
    (N'tour guide', N'hướng dẫn viên du lịch', N'Our tour guide spoke excellent English.'),
    (N'transfer', N'đưa đón; chuyển tuyến', N'The hotel offers a free airport transfer.'),
    (N'exchange rate', N'tỷ giá hối đoái', N'The exchange rate is better at the bank.'),
    (N'insurance', N'bảo hiểm', N'Do not travel without travel insurance.'),
    (N'one-way', N'một chiều', N'I bought a one-way ticket to Hanoi.'),
    (N'view', N'quang cảnh', N'Our room had a beautiful view of the sea.'),
    (N'explore', N'khám phá', N'We rented bikes to explore the countryside.'),
    (N'abroad', N'ở nước ngoài', N'She wants to study abroad next year.'),
    (N'carry-on', N'hành lý xách tay', N'You can bring one carry-on bag on the plane.'),
    (N'check-out', N'trả phòng', N'Check-out time is 12 noon.'),
    (N'adventure', N'cuộc phiêu lưu', N'Travelling alone was a great adventure.')
    ) AS t(v, m, e);
END

COMMIT TRAN;

SELECT s.FlashcardSetId, s.FlashcardSetName, s.UserId, s.LanguageID, COUNT(f.FlashcardId) AS Cards
FROM FlashcardSet s LEFT JOIN Flashcard f ON f.FlashcardSetId = s.FlashcardSetId
WHERE s.UserId = @userId
GROUP BY s.FlashcardSetId, s.FlashcardSetName, s.UserId, s.LanguageID;
