"use client";

import {
    createContext,
    useContext,
    useEffect,
    useMemo,
    useState,
    type ReactNode,
} from "react";

export type Language = "vi" | "en";

type TranslationValue = {
    header: {
        searchPlaceholder: string;
        notificationsTitle: string;
        darkModeTitle: string;
        lightModeTitle: string;
        languageTitle: string;
        languageLabel: string;
        avatarAlt: string;
        myProfile: string;
        logOut: string;
        login: string;
        register: string;
    };
    auth: {
        login: {
            title: string;
            emailLabel: string;
            passwordLabel: string;
            submitButton: string;
            orContinueWith: string;
            noAccount: string;
            signIn: string;
        };
        register: {
            title: string;
            firstName: string;
            lastName: string;
            username: string;
            emailLabel: string;
            passwordLabel: string;
            confirmPassword: string;
            terms: string;
            createAccount: string;
            alreadyAccount: string;
            loginHere: string;
        };
    };
    home: {
        title: string;
        subtitle: string;
    };
    sidebar: {
        toolBrand: string;
        collapse: string;
        expand: string;
        dashboard: string;
        flashcard: string;
        listening: string;
        test: string;
        speaking: string;
        writing: string;
    };
    profile: {
        fullName: string;
        email: string;
        changeAvatar: string;
        editField: string;
        saveField: string;
        cancelEdit: string;
        notProvided: string;
        loadError: string;
        avatarUpdateError: string;
        updateError: string;
        emptyFieldError: string;
        invalidEmailError: string;
    };
    dashboard: {
        welcome: string;
        welcomeSubtitle: string;
        createButton: string;
        totalFlashcards: string;
        viewLibrary: string;
        learningStreak: string;
        lastStudied: string;
        masteryLevel: string;
        totalPoints: string;
        viewRewards: string;
        daysUnit: string;
        streakKeepGoing: string;
        streakStart: string;
        studiedSets: string;
        totalSets: string;
        recentActivity: string;
        flashcardSetsTitle: string;
        noFlashcardSets: string;
        mineTab: string;
        sharedTab: string;
        sharedEmpty: string;
        sharedEmptyHint: string;
        sharedBy: string;
        newBadge: string;
        permissionViewer: string;
        permissionWriter: string;
        permissionAdmin: string;
        learnedProgress: string;
        sharedLoadError: string;
        sharedNewCount: string;
        cardsCountLabel: string;
        paginationPrevious: string;
        paginationNext: string;
        quickActions: string;
        uploadContent: string;
        myLibrary: string;
        playGames: string;
        learningPaths: string;
        dueForReview: string;
        viewAll: string;
        overdue: string;
        dueToday: string;
        dueSoon: string;
        activity1Title: string;
        activity1Meta: string;
        activity2Title: string;
        activity2Meta: string;
        activity3Title: string;
        activity3Meta: string;
        activity4Title: string;
        activity4Meta: string;
        activity5Title: string;
        activity5Meta: string;
        review1Question: string;
        review1Category: string;
        review2Question: string;
        review2Category: string;
        review3Question: string;
        review3Category: string;
    };
    flashcardModal: {
        title: string;
        nameLabel: string;
        namePlaceholder: string;
        nameRequiredError: string;
        descriptionLabel: string;
        descriptionPlaceholder: string;
        languageLabel: string;
        languagePlaceholder: string;
        languageRequiredError: string;
        createError: string;
        createSuccess: string;
        resultSuccessTitle: string;
        resultErrorTitle: string;
        continueNowButton: string;
        cancelButton: string;
        createButton: string;
    };
    flashcardWords: {
        title: string;
        subtitle: string;
        addCard: string;
        importFromExcel: string;
        bulkAdd: string;
        reorder: string;
        settings: string;
        frontLabel: string;
        backLabel: string;
        exampleLabel: string;
        addExampleButton: string;
        frontPlaceholder: string;
        backPlaceholder: string;
        examplePlaceholder: string;
        cardsCountLabel: string;
        reorderTip: string;
        previewTitle: string;
        flipCard: string;
        exampleSectionLabel: string;
        tipsTitle: string;
        tipsBody: string;
        back: string;
        saveAndContinue: string;
        saving: string;
        draftSaving: string;
        draftSaved: string;
        draftError: string;
        deleteCard: string;
        addImage: string;
        removeImage: string;
        imageUploadError: string;
        emptyPreview: string;
        publishSuccessTitle: string;
        publishSuccessMessage: string;
        continueButton: string;
        editNameTitle: string;
        editDescriptionTitle: string;
        updateButton: string;
        cancelButton: string;
        updateSetError: string;
    };
    flashcardSetDetail: {
        loading: string;
        loadError: string;
        backToDashboard: string;
        wordsTitle: string;
        noWords: string;
        exampleSectionLabel: string;
    };
    flashcardStudy: {
        loadError: string;
        backToDashboard: string;
        studyModeTab: string;
        allCardsTab: string;
        allCategories: string;
        hideMastered: string;
        shuffle: string;
        clickToReveal: string;
        iKnowThis: string;
        resetProgress: string;
        previous: string;
        next: string;
        markCardStar: string;
        cardStarred: string;
        playPronunciation: string;
        editCard: string;
        editSet: string;
        imageLabel: string;
        changeImage: string;
        requiredFieldsError: string;
        updateCardError: string;
        starError: string;
        cardOfLabel: string;
        statsTitle: string;
        totalCards: string;
        mastered: string;
        inProgress: string;
        notStarted: string;
        starredCards: string;
        starredOnly: string;
        emptyState: string;
        allMasteredState: string;
    };
    shareModal: {
        openButton: string;
        title: string;
        emailLabel: string;
        emailPlaceholder: string;
        hint: string;
        removeEmail: string;
        messageLabel: string;
        messagePlaceholder: string;
        permissionLabel: string;
        permissionLoading: string;
        permissionLoadError: string;
        permissionRetry: string;
        checkButton: string;
        checking: string;
        shareButton: string;
        sharing: string;
        closeButton: string;
        cancelButton: string;
        invalidFormat: string;
        emailsNotFound: string;
        checkSuccess: string;
        checkError: string;
        shareError: string;
        shareSuccess: string;
    };
    mergeModal: {
        openButton: string;
        selectionHint: string;
        selectSetLabel: string;
        selectionCount: string;
        selectionCards: string;
        selectionNeedMore: string;
        clearSelection: string;
        exitSelection: string;
        continueButton: string;
        title: string;
        nameLabel: string;
        namePlaceholder: string;
        nameRequired: string;
        descriptionLabel: string;
        descriptionPlaceholder: string;
        orderLabel: string;
        sharedMarker: string;
        moveUp: string;
        moveDown: string;
        removeSet: string;
        languageLabel: string;
        languageAuto: string;
        languageLoadError: string;
        note: string;
        totalCards: string;
        mergeButton: string;
        merging: string;
        closeButton: string;
        cancelButton: string;
        minSets: string;
        maxSets: string;
        setNotFound: string;
        languageMismatch: string;
        mergeError: string;
    };
    listening: {
        title: string;
        subtitle: string;
        demoBanner: string;
        stepUpload: string;
        stepReview: string;
        stepPractice: string;
        dropTitle: string;
        dropHint: string;
        chooseFile: string;
        removeFile: string;
        titleLabel: string;
        titlePlaceholder: string;
        audioLanguage: string;
        ratioLabel: string;
        ratioEasy: string;
        ratioMedium: string;
        ratioHard: string;
        previewLabel: string;
        preferContent: string;
        analyze: string;
        analyzing: string;
        analyzingTitle: string;
        analyzingHint: string;
        cancelAnalyze: string;
        errNoFile: string;
        errNoTitle: string;
        errType: string;
        errSize: string;
        errDuration: string;
        errNoBlanks: string;
        saveError: string;
        reviewSummary: string;
        reviewHint: string;
        reroll: string;
        backButton: string;
        startPractice: string;
        editSentence: string;
        saveSentence: string;
        cancelEdit: string;
        playSentence: string;
        pauseSentence: string;
        sentenceOf: string;
        scoreLabel: string;
        speedLabel: string;
        hintButton: string;
        checkButton: string;
        nextSentence: string;
        seeResult: string;
        errFillOne: string;
        allCorrect: string;
        someWrong: string;
        resultTitle: string;
        resultSummary: string;
        hintsUsed: string;
        reviewWords: string;
        noMistakes: string;
        retry: string;
        newExercise: string;
        historyButton: string;
        historyTitle: string;
        historyClose: string;
        historyEmpty: string;
        historyLoadError: string;
        historyOpenError: string;
        historyRetry: string;
        historyNeverDone: string;
        historyLastScore: string;
        historyQuestions: string;
        addWordTitle: string;
        addWordFront: string;
        addWordMeaning: string;
        addWordMeaningPlaceholder: string;
        addWordExample: string;
        addWordSets: string;
        addWordSearch: string;
        addWordNoSets: string;
        addWordCards: string;
        addWordNewSet: string;
        addWordNewSetName: string;
        addWordLanguage: string;
        addWordSubmit: string;
        addWordCancel: string;
        addWordMeaningRequired: string;
        addWordSetRequired: string;
        addWordSaved: string;
        addWordDuplicate: string;
        addWordLoadError: string;
        addWordSaveError: string;
        addWordWordRequired: string;
        addWordNoLetters: string;
        addWordTooLong: string;
        addWordSetNameRequired: string;
        addWordSetNameTaken: string;
        addWordLanguageRequired: string;
    };
    writing: {
        title: string;
        subtitle: string;
        modeGroup: string;
        modeOrder: string;
        modeTranslate: string;
        modeParagraph: string;
        loading: string;
        loadError: string;
        retryLoad: string;
        checkButton: string;
        nextSentence: string;
        orderInstruction: string;
        orderAnswerArea: string;
        orderWordBank: string;
        orderEmpty: string;
        orderAddHint: string;
        errOrderEmpty: string;
        hintButton: string;
        hintText: string;
        clearButton: string;
        correct: string;
        wrongOrder: string;
        translateInstruction: string;
        translateLabel: string;
        translatePlaceholder: string;
        errTranslateEmpty: string;
        statusCorrect: string;
        statusClose: string;
        statusWrong: string;
        matchLabel: string;
        missingWords: string;
        acceptedAnswers: string;
        topicLabel: string;
        newTopic: string;
        topicLoading: string;
        unitWords: string;
        unitChars: string;
        essayTitle: string;
        highlightHint: string;
        errAiBusy: string;
        gradingWaitTitle: string;
        gradingWaitHint: string;
        paragraphLabel: string;
        paragraphPlaceholder: string;
        wordCount: string;
        wordRange: string;
        quotaLabel: string;
        quotaHint: string;
        errParaEmpty: string;
        errParaShort: string;
        errParaLong: string;
        errQuota: string;
        submit: string;
        grading: string;
        overallScore: string;
        critGrammar: string;
        critVocabulary: string;
        critCoherence: string;
        critCohesion: string;
        critTaskAchievement: string;
        issuesTitle: string;
        noIssues: string;
        issueGrammar: string;
        issueVocabulary: string;
        issueSpelling: string;
        issueStyle: string;
        rewrittenTitle: string;
        writeAnother: string;
        historyButton: string;
        historyTitle: string;
        historyClose: string;
        historyEmpty: string;
        historyRetry: string;
        historyLoadError: string;
        historyOpenError: string;
        historyScore: string;
        historyViewing: string;
        historyBack: string;
        pickTitle: string;
        pickDescription: string;
        pickLanguageLabel: string;
        startButton: string;
        closeButton: string;
        changeLanguage: string;
        languageNames: { en: string; ja: string; zh: string };
        levelLabel: string;
        level1: string;
        level2: string;
        level3: string;
    };
};

const translations: Record<Language, TranslationValue> = {
    vi: {
        header: {
            searchPlaceholder: "Tìm khóa học hoặc bài học...",
            notificationsTitle: "Thông báo",
            darkModeTitle: "Chế độ tối",
            lightModeTitle: "Chế độ sáng",
            languageTitle: "Đổi ngôn ngữ",
            languageLabel: "EN",
            avatarAlt: "Ảnh hồ sơ",
            myProfile: "Thông tin cá nhân",
            logOut: "Đăng xuất",
            login: "Đăng nhập",
            register: "Đăng ký",
        },
        auth: {
            login: {
                title: "Đăng nhập để tiếp tục học",
                emailLabel: "Email của bạn",
                passwordLabel: "Mật khẩu",
                submitButton: "Đăng nhập",
                orContinueWith: "Hoặc tiếp tục với",
                noAccount: "Chưa có tài khoản?",
                signIn: "Đăng ký ngay",
            },
            register: {
                title: "Tạo tài khoản học tập",
                firstName: "Tên",
                lastName: "Họ",
                username: "Tên người dùng",
                emailLabel: "Email của bạn",
                passwordLabel: "Mật khẩu",
                confirmPassword: "Xác nhận mật khẩu",
                terms: "Tôi đồng ý với",
                createAccount: "Tạo tài khoản",
                alreadyAccount: "Đã có tài khoản?",
                loginHere: "Đăng nhập ngay",
            },
        },
        home: {
            title: "Chào mừng bạn đến với Learn Language",
            subtitle: "Bắt đầu hành trình học ngôn ngữ của bạn và đổi ngôn ngữ để trải nghiệm toàn bộ nền tảng theo cách bạn muốn.",
        },
        sidebar: {
            toolBrand: "Học Ngôn Ngữ",
            collapse: "Thu gọn",
            expand: "Mở rộng",
            dashboard: "Bảng điều khiển",
            flashcard: "Flashcard",
            listening: "Nghe",
            test: "Bài kiểm tra",
            speaking: "Nói",
            writing: "Viết",
        },
        profile: {
            fullName: "Họ và tên",
            email: "Email",
            changeAvatar: "Đổi ảnh đại diện",
            editField: "Chỉnh sửa",
            saveField: "Lưu",
            cancelEdit: "Hủy",
            notProvided: "Chưa cập nhật",
            loadError: "Không thể tải hồ sơ.",
            avatarUpdateError: "Cập nhật ảnh đại diện thất bại.",
            updateError: "Cập nhật hồ sơ thất bại.",
            emptyFieldError: "Trường này không được để trống.",
            invalidEmailError: "Vui lòng nhập email hợp lệ.",
        },
        dashboard: {
            welcome: "Chào mừng trở lại",
            welcomeSubtitle: "Cố gắng hôm nay, tốt hơn ngày mai.",
            createButton: "Tạo bộ thẻ mới",
            totalFlashcards: "Tổng số thẻ ghi nhớ",
            viewLibrary: "Xem thư viện",
            learningStreak: "Chuỗi ngày học",
            lastStudied: "Học lần cuối: Hôm nay",
            masteryLevel: "Mức độ thành thạo",
            totalPoints: "Tổng điểm",
            viewRewards: "Xem phần thưởng",
            daysUnit: "ngày",
            streakKeepGoing: "Giữ vững phong độ nhé!",
            streakStart: "Học hôm nay để bắt đầu chuỗi",
            studiedSets: "Tổng số thẻ",
            totalSets: "Tổng số bộ thẻ",
            recentActivity: "Hoạt động gần đây",
            flashcardSetsTitle: "Bộ thẻ ghi nhớ của bạn",
            noFlashcardSets: "Bạn chưa có bộ thẻ ghi nhớ nào. Hãy tạo bộ đầu tiên!",
            mineTab: "Của tôi",
            sharedTab: "Được chia sẻ",
            sharedEmpty: "Chưa có ai chia sẻ bộ thẻ cho bạn.",
            sharedEmptyHint: "Khi có người chia sẻ, bộ thẻ sẽ xuất hiện ở đây.",
            sharedBy: "Chia sẻ bởi {name}",
            newBadge: "Mới",
            permissionViewer: "Chỉ xem",
            permissionWriter: "Chỉnh sửa",
            permissionAdmin: "Quản trị",
            learnedProgress: "{learned}/{total} thẻ đã thuộc",
            sharedLoadError: "Không thể tải các bộ thẻ được chia sẻ. Vui lòng thử lại.",
            sharedNewCount: "{count} bộ thẻ mới được chia sẻ với bạn",
            cardsCountLabel: "{count} thẻ",
            paginationPrevious: "Trước",
            paginationNext: "Sau",
            quickActions: "Thao tác nhanh",
            uploadContent: "Tải nội dung lên",
            myLibrary: "Thư viện của tôi",
            playGames: "Chơi trò chơi",
            learningPaths: "Lộ trình học",
            dueForReview: "Cần ôn tập",
            viewAll: "Xem tất cả",
            overdue: "Quá hạn",
            dueToday: "Đến hạn hôm nay",
            dueSoon: "Sắp đến hạn",
            activity1Title: "Đã học 15 thẻ ghi nhớ Tâm lý học",
            activity1Meta: "2 giờ trước · 8 thẻ",
            activity2Title: 'Đã tạo bộ thẻ mới "Động từ tiếng Tây Ban Nha"',
            activity2Meta: "Hôm qua · 24 thẻ",
            activity3Title: 'Đã hoàn thành "Tuần 1" tiếng Tây Ban Nha cơ bản',
            activity3Meta: "Hôm qua",
            activity4Title: 'Đạt thành tích "Chuỗi 7 ngày"',
            activity4Meta: "3 ngày trước · 50 điểm",
            activity5Title: 'Đã chơi trò chơi "Đua thẻ ghi nhớ"',
            activity5Meta: "4 ngày trước · 8 câu trả lời đúng",
            review1Question: "Điều kiện hóa cổ điển là gì?",
            review1Category: "Nền tảng Tâm lý học",
            review2Question: "¿Cómo estás?",
            review2Category: "Tiếng Tây Ban Nha cơ bản",
            review3Question: "Thủ đô của Pháp là gì?",
            review3Category: "Địa lý thế giới",
        },
        flashcardModal: {
            title: "Tạo bộ thẻ ghi nhớ mới",
            nameLabel: "Tên",
            namePlaceholder: "Nhập tên bộ thẻ ghi nhớ...",
            nameRequiredError: "Tên bộ thẻ ghi nhớ là bắt buộc.",
            descriptionLabel: "Mô tả",
            descriptionPlaceholder: "Nhập mô tả cho bộ thẻ ghi nhớ này...",
            languageLabel: "Ngôn ngữ",
            languagePlaceholder: "Chọn ngôn ngữ",
            languageRequiredError: "Vui lòng chọn ngôn ngữ.",
            createError: "Không thể tạo bộ flashcard. Vui lòng thử lại.",
            createSuccess: "Tạo bộ flashcard thành công!",
            resultSuccessTitle: "Thành công!",
            resultErrorTitle: "Thất bại",
            continueNowButton: "Tiếp tục ngay",
            cancelButton: "Hủy",
            createButton: "Tạo",
        },
        flashcardWords: {
            title: "Thêm từ vào bộ thẻ ghi nhớ",
            subtitle: "Thêm từ và nghĩa của chúng. Bạn có thể chỉnh sửa sau.",
            addCard: "Thêm thẻ",
            importFromExcel: "Nhập từ Excel",
            bulkAdd: "Thêm hàng loạt",
            reorder: "Sắp xếp lại",
            settings: "Cài đặt",
            frontLabel: "Từ/Cụm từ (Mặt trước)",
            backLabel: "Nghĩa (Mặt sau)",
            exampleLabel: "Câu ví dụ",
            addExampleButton: "Thêm câu ví dụ",
            frontPlaceholder: "Nhập từ hoặc cụm từ...",
            backPlaceholder: "Nhập nghĩa...",
            examplePlaceholder: "Nhập câu ví dụ...",
            cardsCountLabel: "{count} thẻ",
            reorderTip: "Mẹo: Kéo thả để sắp xếp lại thứ tự thẻ",
            previewTitle: "Xem trước",
            flipCard: "Lật thẻ",
            exampleSectionLabel: "Ví dụ",
            tipsTitle: "Mẹo",
            tipsBody: "Bạn có thể kéo thả để sắp xếp lại thẻ và giờ đây có thể thêm ví dụ cụ thể.",
            back: "Quay lại",
            saveAndContinue: "Lưu & Tiếp tục",
            saving: "Đang lưu...",
            draftSaving: "Đang lưu nháp...",
            draftSaved: "Đã lưu nháp",
            draftError: "Không thể lưu nháp",
            deleteCard: "Xóa thẻ",
            addImage: "Thêm hình ảnh",
            removeImage: "Xóa hình ảnh",
            imageUploadError: "Không thể tải lên hình ảnh.",
            emptyPreview: "Nhập nội dung để xem trước thẻ.",
            publishSuccessTitle: "Thành công!",
            publishSuccessMessage: "Bộ thẻ ghi nhớ của bạn đã được lưu và xuất bản.",
            continueButton: "Tiếp tục",
            editNameTitle: "Chỉnh sửa tên bộ thẻ",
            editDescriptionTitle: "Chỉnh sửa mô tả",
            updateButton: "Cập nhật",
            cancelButton: "Hủy",
            updateSetError: "Không thể cập nhật bộ thẻ.",
        },
        flashcardSetDetail: {
            loading: "Đang tải bộ thẻ...",
            loadError: "Không thể tải bộ thẻ này.",
            backToDashboard: "Quay lại trang chính",
            wordsTitle: "Từ vựng",
            noWords: "Bộ thẻ này chưa có từ nào.",
            exampleSectionLabel: "Ví dụ",
        },
        flashcardStudy: {
            loadError: "Không thể tải bộ thẻ này.",
            backToDashboard: "Quay lại trang chính",
            studyModeTab: "Chế độ học",
            allCardsTab: "Tất cả thẻ",
            allCategories: "Tất cả danh mục",
            hideMastered: "Ẩn thẻ đã thuộc",
            shuffle: "Xáo trộn",
            clickToReveal: "Nhấn để xem đáp án",
            iKnowThis: "Tôi đã biết",
            resetProgress: "Đặt lại tiến độ",
            previous: "Trước",
            next: "Sau",
            markCardStar: "Đánh dấu sao thẻ này",
            cardStarred: "Thẻ dấu sao",
            playPronunciation: "Nghe phát âm",
            editCard: "Chỉnh sửa thẻ",
            editSet: "Chỉnh sửa",
            imageLabel: "Hình ảnh",
            changeImage: "Đổi hình ảnh",
            requiredFieldsError: "Vui lòng nhập từ vựng và nghĩa.",
            updateCardError: "Không thể cập nhật thẻ. Vui lòng thử lại.",
            starError: "Không thể đánh dấu sao thẻ này. Vui lòng thử lại.",
            cardOfLabel: "Thẻ {current} / {total}",
            statsTitle: "Thống kê học tập",
            totalCards: "Tổng số thẻ",
            mastered: "Đã thuộc",
            inProgress: "Đang học",
            notStarted: "Chưa học",
            starredCards: "Tổng số thẻ sao",
            starredOnly: "Thẻ dấu sao",
            emptyState: "Bộ thẻ này chưa có thẻ nào.",
            allMasteredState: "Bạn đã thuộc tất cả các thẻ trong bộ này!",
        },
        shareModal: {
            openButton: "Chia sẻ",
            title: "Chia sẻ bộ flashcard",
            emailLabel: "Email người nhận",
            emailPlaceholder: "nhapemail@vidu.com",
            hint: "Nhấn Enter, dấu phẩy hoặc khoảng trắng để thêm email. Người nhận cần có tài khoản trong hệ thống.",
            removeEmail: "Xóa email",
            messageLabel: "Lời nhắn (không bắt buộc)",
            messagePlaceholder: "Nhập lời nhắn gửi kèm cho người nhận...",
            permissionLabel: "Quyền truy cập",
            permissionLoading: "Đang tải quyền...",
            permissionLoadError: "Không thể tải danh sách quyền.",
            permissionRetry: "Thử lại",
            checkButton: "Kiểm tra email",
            checking: "Đang kiểm tra...",
            shareButton: "Chia sẻ",
            sharing: "Đang chia sẻ...",
            closeButton: "Đóng",
            cancelButton: "Hủy",
            invalidFormat: "Có email không đúng định dạng. Vui lòng sửa hoặc xóa.",
            emailsNotFound: "Các email chưa có tài khoản:",
            checkSuccess: "Tất cả email hợp lệ. Bạn có thể chia sẻ.",
            checkError: "Không thể kiểm tra email. Vui lòng thử lại.",
            shareError: "Không thể chia sẻ bộ flashcard. Vui lòng thử lại.",
            shareSuccess: "Đã chia sẻ bộ flashcard thành công!",
        },
        mergeModal: {
            openButton: "Gộp bộ thẻ",
            selectionHint: "Chọn ít nhất 2 bộ thẻ để gộp. Bạn có thể chọn qua nhiều trang và cả tab “Được chia sẻ”.",
            selectSetLabel: "Chọn bộ thẻ {name}",
            selectionCount: "Đã chọn {count} bộ",
            selectionCards: "{count} thẻ",
            selectionNeedMore: "Chọn thêm ít nhất 1 bộ để gộp",
            clearSelection: "Bỏ chọn tất cả",
            exitSelection: "Hủy",
            continueButton: "Gộp",
            title: "Gộp bộ thẻ",
            nameLabel: "Tên bộ mới",
            namePlaceholder: "Nhập tên cho bộ thẻ gộp",
            nameRequired: "Vui lòng nhập tên cho bộ thẻ mới.",
            descriptionLabel: "Mô tả (không bắt buộc)",
            descriptionPlaceholder: "Nhập mô tả cho bộ thẻ mới...",
            orderLabel: "Các bộ sẽ được gộp (theo thứ tự)",
            sharedMarker: "Được chia sẻ",
            moveUp: "Chuyển lên",
            moveDown: "Chuyển xuống",
            removeSet: "Bỏ bộ này",
            languageLabel: "Ngôn ngữ của bộ mới",
            languageAuto: "Tự động theo các bộ gốc",
            languageLoadError: "Không thể tải danh sách ngôn ngữ. Bạn vẫn có thể để tự động.",
            note: "Các bộ gốc được giữ nguyên. Tiến độ học không được sao chép sang bộ mới.",
            totalCards: "Tổng cộng {count} thẻ.",
            mergeButton: "Gộp bộ thẻ",
            merging: "Đang gộp...",
            closeButton: "Đóng",
            cancelButton: "Hủy",
            minSets: "Cần ít nhất 2 bộ thẻ để gộp.",
            maxSets: "Chỉ có thể gộp tối đa 20 bộ cùng lúc.",
            setNotFound: "Một trong các bộ đã chọn không còn truy cập được. Hãy bỏ bộ đó và thử lại.",
            languageMismatch: "Các bộ đã chọn dùng nhiều ngôn ngữ khác nhau. Hãy chọn ngôn ngữ cho bộ mới.",
            mergeError: "Không thể gộp các bộ thẻ. Vui lòng thử lại.",
        },
        listening: {
            title: "Nghe chép chính tả",
            subtitle: "Tải lên một đoạn audio, hệ thống sẽ đục lỗ các từ để bạn nghe và điền lại.",
            demoBanner: "Chế độ demo: backend chưa sẵn sàng nên transcript là văn bản mẫu, không phải nội dung audio thật.",
            stepUpload: "Tải audio",
            stepReview: "Xem lại",
            stepPractice: "Làm bài",
            dropTitle: "Kéo thả file audio vào đây",
            dropHint: "{types} · tối đa {minutes} phút · {mb} MB",
            chooseFile: "Chọn file",
            removeFile: "Bỏ file",
            titleLabel: "Tên bài",
            titlePlaceholder: "Ví dụ: Tokyo travel podcast",
            audioLanguage: "Ngôn ngữ trong audio",
            ratioLabel: "Tỉ lệ từ bị đục lỗ",
            ratioEasy: "Dễ",
            ratioMedium: "Vừa",
            ratioHard: "Khó",
            previewLabel: "Xem trước một câu mẫu",
            preferContent: "Ưu tiên đục danh từ, động từ, tính từ (bỏ qua a, the, of...)",
            analyze: "Phân tích audio",
            analyzing: "Đang phân tích...",
            analyzingTitle: "Đang phân tích audio",
            analyzingHint: "Quá trình có thể mất vài phút tuỳ dung lượng file. Vui lòng không đóng hoặc rời khỏi trang này.",
            cancelAnalyze: "Huỷ",
            errNoFile: "Hãy chọn một file audio.",
            errNoTitle: "Hãy nhập tên bài.",
            errType: "Định dạng không được hỗ trợ. Hãy dùng {types}.",
            errSize: "File quá lớn. Tối đa {mb} MB.",
            errDuration: "Audio dài quá {minutes} phút. Hãy cắt ngắn rồi thử lại.",
            errNoBlanks: "Bài chưa có lỗ nào. Hãy bấm vào một từ để đục lỗ.",
            saveError: "Không lưu được thay đổi. Vui lòng thử lại.",
            reviewSummary: "Đã tách {sentences} câu · {blanks} lỗ",
            reviewHint: "Bấm vào một từ để bật hoặc tắt lỗ. Nếu transcript nghe sai, hãy sửa câu trước khi làm bài.",
            reroll: "Đục lại ngẫu nhiên",
            backButton: "Quay lại",
            startPractice: "Bắt đầu làm bài",
            editSentence: "Sửa câu",
            saveSentence: "Lưu câu",
            cancelEdit: "Hủy",
            playSentence: "Phát câu",
            pauseSentence: "Dừng",
            sentenceOf: "Câu {current} / {total}",
            scoreLabel: "Điểm",
            speedLabel: "Tốc độ",
            hintButton: "Gợi ý (−1 điểm)",
            checkButton: "Kiểm tra",
            nextSentence: "Câu tiếp theo",
            seeResult: "Xem kết quả",
            errFillOne: "Điền ít nhất một ô trước khi kiểm tra.",
            allCorrect: "Chính xác cả {count} ô.",
            someWrong: "Đúng {correct}/{total} ô. Đáp án: {answers}",
            resultTitle: "Hoàn thành bài",
            resultSummary: "Bạn điền đúng {score}/{total} ô.",
            hintsUsed: "Đã dùng {count} gợi ý.",
            reviewWords: "Từ cần ôn lại",
            noMistakes: "Không có từ nào sai, rất tốt!",
            retry: "Làm lại bài này",
            newExercise: "Tạo bài mới",
            historyButton: "Lịch sử luyện nghe",
            historyTitle: "Lịch sử luyện nghe",
            historyClose: "Đóng",
            historyEmpty: "Bạn chưa có bài nghe nào. Hãy tải một file audio lên để bắt đầu.",
            historyLoadError: "Không tải được lịch sử.",
            historyOpenError: "Không mở được bài này.",
            historyRetry: "Thử lại",
            historyNeverDone: "Chưa làm bài này",
            historyLastScore: "Lần gần nhất: {score}/{total} ({count} lần làm)",
            historyQuestions: "{count} câu",
            addWordTitle: "Thêm vào bộ thẻ",
            addWordFront: "Từ (mặt trước)",
            addWordMeaning: "Nghĩa (mặt sau)",
            addWordMeaningPlaceholder: "Nhập nghĩa của từ, ví dụ: tốt, giỏi",
            addWordExample: "Câu ví dụ",
            addWordSets: "Bộ thẻ",
            addWordSearch: "Tìm bộ thẻ",
            addWordNoSets: "Chưa có bộ thẻ nào.",
            addWordCards: "{count} thẻ",
            addWordNewSet: "Tạo bộ thẻ mới",
            addWordNewSetName: "Tên bộ thẻ mới",
            addWordLanguage: "Ngôn ngữ",
            addWordSubmit: "Thêm thẻ",
            addWordCancel: "Hủy",
            addWordMeaningRequired: "Nhập nghĩa của từ trước khi thêm.",
            addWordSetRequired: "Chọn ít nhất một bộ thẻ hoặc tạo bộ mới.",
            addWordSaved: "Đã thêm \"{word}\" vào {sets}",
            addWordDuplicate: "\"{word}\" đã có trong {sets}.",
            addWordLoadError: "Không tải được danh sách bộ thẻ.",
            addWordSaveError: "Không thêm được thẻ.",
            addWordWordRequired: "Nhập từ cần lưu.",
            addWordNoLetters: "Từ phải có ít nhất một chữ cái hoặc chữ số.",
            addWordTooLong: "Tối đa {max} ký tự.",
            addWordSetNameRequired: "Nhập tên bộ thẻ mới.",
            addWordSetNameTaken: "Bạn đã có bộ thẻ tên này. Hãy chọn nó trong danh sách.",
            addWordLanguageRequired: "Chọn ngôn ngữ cho bộ mới.",
        },
        writing: {
            title: "Luyện viết",
            subtitle: "Viết câu và đoạn văn, nhận kết quả chấm và gợi ý sửa ngay.",
            modeGroup: "Chế độ luyện viết",
            modeOrder: "Sắp xếp từ",
            modeTranslate: "Dịch câu",
            modeParagraph: "Viết đoạn (AI chấm)",
            loading: "Đang tải câu...",
            loadError: "Không tải được bài.",
            retryLoad: "Thử lại",
            checkButton: "Kiểm tra",
            nextSentence: "Câu tiếp theo",
            orderInstruction: "Sắp xếp các từ thành câu hoàn chỉnh",
            orderAnswerArea: "Câu của bạn",
            orderWordBank: "Các từ có thể chọn",
            orderEmpty: "Bấm vào từ bên dưới để đặt vào câu",
            orderAddHint: "Bấm dấu + trên một từ để thêm vào flashcard.",
            errOrderEmpty: "Hãy đặt ít nhất một từ vào câu trước.",
            hintButton: "Gợi ý",
            hintText: "Câu bắt đầu bằng: {words}",
            clearButton: "Xoá hết",
            correct: "Chính xác.",
            wrongOrder: "Chưa đúng. Đáp án: {answer}",
            translateInstruction: "Dịch câu sau",
            translateLabel: "Câu dịch của bạn",
            translatePlaceholder: "Nhập câu trả lời...",
            errTranslateEmpty: "Nhập câu trả lời trước khi kiểm tra.",
            statusCorrect: "Chính xác",
            statusClose: "Gần đúng",
            statusWrong: "Chưa đúng",
            matchLabel: "Độ khớp {percent}%",
            missingWords: "Thiếu",
            acceptedAnswers: "Đáp án chấp nhận được",
            topicLabel: "Đề bài",
            newTopic: "Đổi đề",
            topicLoading: "Đang tải đề bài...",
            unitWords: "từ",
            unitChars: "ký tự",
            essayTitle: "Bài viết của bạn",
            highlightHint: "Bấm vào phần được tô màu để xem giải thích.",
            errAiBusy: "AI đang bận nên chưa chấm được. Bạn không bị trừ lượt, hãy thử lại sau ít phút.",
            gradingWaitTitle: "Đang chấm bài, vui lòng chờ...",
            gradingWaitHint: "AI đang đọc và chấm bài của bạn, việc này có thể mất vài chục giây. Đừng đóng trang nhé.",
            paragraphLabel: "Bài viết của bạn",
            paragraphPlaceholder: "Viết bằng ngôn ngữ bạn đang học...",
            wordCount: "{count} / {max} {unit}",
            wordRange: "Viết {min}–{max} {unit}",
            quotaLabel: "Lượt chấm hôm nay: {used}/{limit}",
            quotaHint: "Mỗi lần gửi chấm trừ 1 lượt",
            errParaEmpty: "Hãy viết nội dung trước khi gửi chấm.",
            errParaShort: "Bài viết cần ít nhất {min} {unit}.",
            errParaLong: "Bài viết tối đa {max} {unit}.",
            errQuota: "Bạn đã dùng hết {limit} lượt chấm hôm nay. Quay lại vào ngày mai nhé.",
            submit: "Gửi chấm",
            grading: "Đang chấm...",
            overallScore: "Điểm tổng",
            critGrammar: "Ngữ pháp",
            critVocabulary: "Từ vựng",
            critCoherence: "Mạch lạc",
            critCohesion: "Liên kết",
            critTaskAchievement: "Đúng đề",
            issuesTitle: "{count} điểm cần sửa",
            noIssues: "Không phát hiện lỗi nào, rất tốt!",
            issueGrammar: "Ngữ pháp",
            issueVocabulary: "Từ vựng",
            issueSpelling: "Chính tả",
            issueStyle: "Văn phong",
            rewrittenTitle: "Bản viết lại tự nhiên hơn",
            writeAnother: "Viết bài khác",
            historyButton: "Lịch sử",
            historyTitle: "Lịch sử bài viết",
            historyClose: "Đóng",
            historyEmpty: "Bạn chưa có bài viết nào được chấm.",
            historyRetry: "Thử lại",
            historyLoadError: "Không tải được lịch sử.",
            historyOpenError: "Không mở được bài này.",
            historyScore: "{score}/10",
            historyViewing: "Bài đã chấm ngày {date}",
            historyBack: "Quay lại luyện viết",
            pickTitle: "Luyện viết",
            pickDescription: "Chọn ngôn ngữ bạn muốn luyện viết.",
            pickLanguageLabel: "Ngôn ngữ luyện",
            startButton: "Bắt đầu",
            closeButton: "Đóng",
            changeLanguage: "Đổi ngôn ngữ luyện",
            languageNames: { en: "Tiếng Anh", ja: "Tiếng Nhật", zh: "Tiếng Trung" },
            levelLabel: "Trình độ",
            level1: "Cơ bản",
            level2: "Trung cấp",
            level3: "Nâng cao",
        },
    },
    en: {
        header: {
            searchPlaceholder: "Search lessons or courses...",
            notificationsTitle: "Notifications",
            darkModeTitle: "Dark mode",
            lightModeTitle: "Light mode",
            languageTitle: "Change language",
            languageLabel: "VN",
            avatarAlt: "Profile picture",
            myProfile: "My profile",
            logOut: "Log out",
            login: "Log in",
            register: "Register",
        },
        auth: {
            login: {
                title: "Log in to continue learning",
                emailLabel: "Your email",
                passwordLabel: "Password",
                submitButton: "Log in",
                orContinueWith: "Or continue with",
                noAccount: "Don’t have an account?",
                signIn: "Sign up",
            },
            register: {
                title: "Create your learning account",
                firstName: "First name",
                lastName: "Last name",
                username: "Username",
                emailLabel: "Your email",
                passwordLabel: "Password",
                confirmPassword: "Confirm password",
                terms: "I agree to the",
                createAccount: "Create account",
                alreadyAccount: "Already have an account?",
                loginHere: "Log in here",
            },
        },
        home: {
            title: "Welcome to Learn Language",
            subtitle: "Start your language-learning journey and switch languages anytime to explore the platform in the way that suits you best.",
        },
        sidebar: {
            toolBrand: "Learn Language",
            collapse: "Collapse",
            expand: "Expand",
            dashboard: "Dashboard",
            flashcard: "Flashcard",
            listening: "Listening",
            test: "Test",
            speaking: "Speaking",
            writing: "Writing",
        },
        profile: {
            fullName: "Full Name",
            email: "Email",
            changeAvatar: "Change avatar",
            editField: "Edit",
            saveField: "Save",
            cancelEdit: "Cancel",
            notProvided: "Not provided",
            loadError: "Failed to load profile.",
            avatarUpdateError: "Failed to update avatar.",
            updateError: "Failed to update profile.",
            emptyFieldError: "This field cannot be empty.",
            invalidEmailError: "Please enter a valid email address.",
        },
        dashboard: {
            welcome: "Welcome back",
            welcomeSubtitle: "Work hard today, be better tomorrow.",
            createButton: "Create New Flashcards",
            totalFlashcards: "Total Flashcards",
            viewLibrary: "View Library",
            learningStreak: "Learning Streak",
            lastStudied: "Last studied: Today",
            masteryLevel: "Mastery Level",
            totalPoints: "Total Points",
            viewRewards: "View Rewards",
            daysUnit: "days",
            streakKeepGoing: "Keep it up!",
            streakStart: "Study today to start a streak",
            studiedSets: "Total Flashcards",
            totalSets: "Total Sets",
            recentActivity: "Recent Activity",
            flashcardSetsTitle: "Your Flashcard Sets",
            noFlashcardSets: "You don't have any flashcard sets yet. Create your first one!",
            mineTab: "Mine",
            sharedTab: "Shared with me",
            sharedEmpty: "Nobody has shared a flashcard set with you yet.",
            sharedEmptyHint: "When someone shares a set, it will show up here.",
            sharedBy: "Shared by {name}",
            newBadge: "New",
            permissionViewer: "View only",
            permissionWriter: "Can edit",
            permissionAdmin: "Admin",
            learnedProgress: "{learned}/{total} cards learned",
            sharedLoadError: "Unable to load shared flashcard sets. Please try again.",
            sharedNewCount: "{count} new flashcard sets shared with you",
            cardsCountLabel: "{count} cards",
            paginationPrevious: "Previous",
            paginationNext: "Next",
            quickActions: "Quick Actions",
            uploadContent: "Upload Content",
            myLibrary: "My Library",
            playGames: "Play Games",
            learningPaths: "Learning Paths",
            dueForReview: "Due For Review",
            viewAll: "View all",
            overdue: "Overdue",
            dueToday: "Due today",
            dueSoon: "Due soon",
            activity1Title: "Studied 15 Psychology flashcards",
            activity1Meta: "2 hours ago · 8 cards",
            activity2Title: 'Created a new flashcard set "Spanish Verbs"',
            activity2Meta: "Yesterday · 24 cards",
            activity3Title: 'Completed "Week 1" of Spanish basics',
            activity3Meta: "Yesterday",
            activity4Title: 'Earned achievement "7-Day Streak"',
            activity4Meta: "3 days ago · 50 points",
            activity5Title: 'Played "Flashcard Race" game',
            activity5Meta: "4 days ago · 8 correct answers",
            review1Question: "What is classical conditioning?",
            review1Category: "Psychology fundamentals",
            review2Question: "¿Cómo estás?",
            review2Category: "Spanish basics",
            review3Question: "What is the capital of France?",
            review3Category: "World geography",
        },
        flashcardModal: {
            title: "Create New Flashcard Set",
            nameLabel: "Name",
            namePlaceholder: "Enter flashcard set name...",
            nameRequiredError: "Flashcard set name is required.",
            descriptionLabel: "Description",
            descriptionPlaceholder: "Enter a description for this flashcard set...",
            languageLabel: "Language",
            languagePlaceholder: "Select a language",
            languageRequiredError: "Please select a language.",
            createError: "Unable to create the flashcard set. Please try again.",
            createSuccess: "Flashcard set created successfully!",
            resultSuccessTitle: "Success!",
            resultErrorTitle: "Something went wrong",
            continueNowButton: "Continue now",
            cancelButton: "Cancel",
            createButton: "Create",
        },
        flashcardWords: {
            title: "Add Words to Your Flashcard Set",
            subtitle: "Add words and their meanings. You can edit them later.",
            addCard: "Add Card",
            importFromExcel: "Import from Excel",
            bulkAdd: "Bulk Add",
            reorder: "Reorder",
            settings: "Settings",
            frontLabel: "Word/Term (Front)",
            backLabel: "Meaning (Back)",
            exampleLabel: "Example Sentence",
            addExampleButton: "Add a example",
            frontPlaceholder: "Enter a word or phrase...",
            backPlaceholder: "Enter the meaning...",
            examplePlaceholder: "Enter an example sentence...",
            cardsCountLabel: "{count} cards",
            reorderTip: "Tip: Drag and drop to reorder cards",
            previewTitle: "Preview",
            flipCard: "Flip Card",
            exampleSectionLabel: "Example",
            tipsTitle: "Tips",
            tipsBody: "You can drag and drop to reorder cards and you can now add specific examples.",
            back: "Back",
            saveAndContinue: "Save & Continue",
            saving: "Saving...",
            draftSaving: "Saving draft...",
            draftSaved: "Draft saved",
            draftError: "Failed to save draft",
            deleteCard: "Delete card",
            addImage: "Add image",
            removeImage: "Remove image",
            imageUploadError: "Failed to upload image.",
            emptyPreview: "Enter card content to see a preview.",
            publishSuccessTitle: "Success!",
            publishSuccessMessage: "Your flashcard set has been saved and published.",
            continueButton: "Continue",
            editNameTitle: "Edit set name",
            editDescriptionTitle: "Edit description",
            updateButton: "Update",
            cancelButton: "Cancel",
            updateSetError: "Unable to update the flashcard set.",
        },
        flashcardSetDetail: {
            loading: "Loading flashcard set...",
            loadError: "Unable to load this flashcard set.",
            backToDashboard: "Back to dashboard",
            wordsTitle: "Words",
            noWords: "This set doesn't have any words yet.",
            exampleSectionLabel: "Example",
        },
        flashcardStudy: {
            loadError: "Unable to load this flashcard set.",
            backToDashboard: "Back to dashboard",
            studyModeTab: "Study Mode",
            allCardsTab: "All Cards",
            allCategories: "All Categories",
            hideMastered: "Hide Mastered",
            shuffle: "Shuffle",
            clickToReveal: "Click to reveal answer",
            iKnowThis: "I Know This",
            resetProgress: "Reset Progress",
            previous: "Previous",
            next: "Next",
            markCardStar: "Star this card",
            cardStarred: "Card starred",
            playPronunciation: "Play pronunciation",
            editCard: "Edit card",
            editSet: "Edit",
            imageLabel: "Image",
            changeImage: "Change image",
            requiredFieldsError: "Please enter the word and its meaning.",
            updateCardError: "Could not update this card. Please try again.",
            starError: "Could not star this card. Please try again.",
            cardOfLabel: "Card {current} of {total}",
            statsTitle: "Study Statistics",
            totalCards: "Total Cards",
            mastered: "Mastered",
            inProgress: "In Progress",
            notStarted: "Not Started",
            starredCards: "Starred Cards",
            starredOnly: "Starred Only",
            emptyState: "This set doesn't have any cards yet.",
            allMasteredState: "You've mastered every card in this set!",
        },
        shareModal: {
            openButton: "Share",
            title: "Share flashcard set",
            emailLabel: "Recipient emails",
            emailPlaceholder: "name@example.com",
            hint: "Press Enter, comma or space to add an email. Recipients must have an account in the system.",
            removeEmail: "Remove email",
            messageLabel: "Message (optional)",
            messagePlaceholder: "Add a note for the recipients...",
            permissionLabel: "Access level",
            permissionLoading: "Loading permissions...",
            permissionLoadError: "Unable to load the permission list.",
            permissionRetry: "Retry",
            checkButton: "Check emails",
            checking: "Checking...",
            shareButton: "Share",
            sharing: "Sharing...",
            closeButton: "Close",
            cancelButton: "Cancel",
            invalidFormat: "Some emails have an invalid format. Please fix or remove them.",
            emailsNotFound: "These emails have no account:",
            checkSuccess: "All emails are valid. You can share now.",
            checkError: "Unable to check emails. Please try again.",
            shareError: "Unable to share the flashcard set. Please try again.",
            shareSuccess: "Flashcard set shared successfully!",
        },
        mergeModal: {
            openButton: "Merge sets",
            selectionHint: "Select at least 2 flashcard sets to merge. You can pick across pages and from the “Shared with me” tab.",
            selectSetLabel: "Select flashcard set {name}",
            selectionCount: "{count} sets selected",
            selectionCards: "{count} cards",
            selectionNeedMore: "Select at least 1 more set to merge",
            clearSelection: "Clear selection",
            exitSelection: "Cancel",
            continueButton: "Merge",
            title: "Merge flashcard sets",
            nameLabel: "New set name",
            namePlaceholder: "Enter a name for the merged set",
            nameRequired: "Please enter a name for the new set.",
            descriptionLabel: "Description (optional)",
            descriptionPlaceholder: "Add a description for the new set...",
            orderLabel: "Sets to merge (in order)",
            sharedMarker: "Shared",
            moveUp: "Move up",
            moveDown: "Move down",
            removeSet: "Remove this set",
            languageLabel: "Language of the new set",
            languageAuto: "Automatic, from the source sets",
            languageLoadError: "Unable to load languages. You can still leave this on automatic.",
            note: "The original sets are kept as they are. Learning progress is not copied to the new set.",
            totalCards: "{count} cards in total.",
            mergeButton: "Merge sets",
            merging: "Merging...",
            closeButton: "Close",
            cancelButton: "Cancel",
            minSets: "You need at least 2 sets to merge.",
            maxSets: "You can merge at most 20 sets at once.",
            setNotFound: "One of the selected sets is no longer accessible. Remove it and try again.",
            languageMismatch: "The selected sets use different languages. Please choose a language for the new set.",
            mergeError: "Unable to merge the flashcard sets. Please try again.",
        },
        listening: {
            title: "Listening dictation",
            subtitle: "Upload an audio clip and the app blanks out some words for you to listen to and fill in.",
            demoBanner: "Demo mode: the backend is not ready, so the transcript is sample text, not your real audio.",
            stepUpload: "Upload audio",
            stepReview: "Review",
            stepPractice: "Practice",
            dropTitle: "Drag and drop an audio file here",
            dropHint: "{types} · up to {minutes} min · {mb} MB",
            chooseFile: "Choose file",
            removeFile: "Remove file",
            titleLabel: "Title",
            titlePlaceholder: "Example: Tokyo travel podcast",
            audioLanguage: "Audio language",
            ratioLabel: "Share of words to blank out",
            ratioEasy: "Easy",
            ratioMedium: "Medium",
            ratioHard: "Hard",
            previewLabel: "Preview on a sample sentence",
            preferContent: "Prefer nouns, verbs and adjectives (skip a, the, of...)",
            analyze: "Analyze audio",
            analyzing: "Analyzing...",
            analyzingTitle: "Analyzing your audio",
            analyzingHint: "This can take a few minutes depending on the file size. Please don't close or leave this page.",
            cancelAnalyze: "Cancel",
            errNoFile: "Choose an audio file.",
            errNoTitle: "Enter a title.",
            errType: "This format is not supported. Use {types}.",
            errSize: "The file is too large. The limit is {mb} MB.",
            errDuration: "The audio is longer than {minutes} minutes. Trim it and try again.",
            errNoBlanks: "There are no blanks yet. Click a word to blank it out.",
            saveError: "Unable to save your changes. Please try again.",
            reviewSummary: "{sentences} sentences · {blanks} blanks",
            reviewHint: "Click a word to turn its blank on or off. If the transcript sounds wrong, fix the sentence before you practice.",
            reroll: "Re-roll blanks",
            backButton: "Back",
            startPractice: "Start practice",
            editSentence: "Edit sentence",
            saveSentence: "Save sentence",
            cancelEdit: "Cancel",
            playSentence: "Play sentence",
            pauseSentence: "Pause",
            sentenceOf: "Sentence {current} / {total}",
            scoreLabel: "Score",
            speedLabel: "Speed",
            hintButton: "Hint (−1 point)",
            checkButton: "Check",
            nextSentence: "Next sentence",
            seeResult: "See result",
            errFillOne: "Fill in at least one blank before checking.",
            allCorrect: "All {count} blanks are correct.",
            someWrong: "{correct}/{total} correct. Answers: {answers}",
            resultTitle: "Exercise complete",
            resultSummary: "You filled in {score}/{total} blanks correctly.",
            hintsUsed: "{count} hints used.",
            reviewWords: "Words to review",
            noMistakes: "No mistakes. Well done!",
            retry: "Try this exercise again",
            newExercise: "New exercise",
            historyButton: "Listening history",
            historyTitle: "Listening history",
            historyClose: "Close",
            historyEmpty: "You have no exercises yet. Upload an audio file to get started.",
            historyLoadError: "Could not load your history.",
            historyOpenError: "Could not open this exercise.",
            historyRetry: "Try again",
            historyNeverDone: "Not practised yet",
            historyLastScore: "Latest: {score}/{total} ({count} attempts)",
            historyQuestions: "{count} sentences",
            addWordTitle: "Add to flashcard set",
            addWordFront: "Word (front)",
            addWordMeaning: "Meaning (back)",
            addWordMeaningPlaceholder: "Enter the meaning, e.g. good, skilled",
            addWordExample: "Example sentence",
            addWordSets: "Flashcard sets",
            addWordSearch: "Search sets",
            addWordNoSets: "No sets yet.",
            addWordCards: "{count} cards",
            addWordNewSet: "Create new set",
            addWordNewSetName: "New set name",
            addWordLanguage: "Language",
            addWordSubmit: "Add card",
            addWordCancel: "Cancel",
            addWordMeaningRequired: "Enter the meaning before adding.",
            addWordSetRequired: "Pick at least one set or create a new one.",
            addWordSaved: "Added \"{word}\" to {sets}",
            addWordDuplicate: "\"{word}\" is already in {sets}.",
            addWordLoadError: "Couldn't load your flashcard sets.",
            addWordSaveError: "Couldn't add the card.",
            addWordWordRequired: "Enter the word.",
            addWordNoLetters: "The word needs at least one letter or number.",
            addWordTooLong: "Up to {max} characters.",
            addWordSetNameRequired: "Enter a name for the new set.",
            addWordSetNameTaken: "You already have a set with this name. Pick it from the list.",
            addWordLanguageRequired: "Pick a language for the new set.",
        },
        writing: {
            title: "Writing practice",
            subtitle: "Write sentences and paragraphs and get instant grading and corrections.",
            modeGroup: "Writing mode",
            modeOrder: "Word order",
            modeTranslate: "Translate",
            modeParagraph: "Paragraph (AI graded)",
            loading: "Loading sentences...",
            loadError: "Couldn't load the exercise.",
            retryLoad: "Try again",
            checkButton: "Check",
            nextSentence: "Next sentence",
            orderInstruction: "Put the words in order to make a sentence",
            orderAnswerArea: "Your sentence",
            orderWordBank: "Available words",
            orderEmpty: "Tap a word below to add it to the sentence",
            orderAddHint: "Press + on a word to add it to a flashcard set.",
            errOrderEmpty: "Add at least one word to the sentence first.",
            hintButton: "Hint",
            hintText: "The sentence starts with: {words}",
            clearButton: "Clear",
            correct: "Correct.",
            wrongOrder: "Not quite. Answer: {answer}",
            translateInstruction: "Translate this sentence",
            translateLabel: "Your translation",
            translatePlaceholder: "Type your answer...",
            errTranslateEmpty: "Type an answer before checking.",
            statusCorrect: "Correct",
            statusClose: "Close",
            statusWrong: "Not quite",
            matchLabel: "{percent}% match",
            missingWords: "Missing",
            acceptedAnswers: "Accepted answers",
            topicLabel: "Topic",
            newTopic: "Change topic",
            topicLoading: "Loading topic...",
            unitWords: "words",
            unitChars: "characters",
            essayTitle: "Your paragraph",
            highlightHint: "Tap a highlighted part to see the explanation.",
            errAiBusy: "The AI is busy right now. You were not charged a grading, please try again in a few minutes.",
            gradingWaitTitle: "Grading your paragraph, please wait...",
            gradingWaitHint: "The AI is reading and grading your paragraph. This can take up to a minute, so please keep this page open.",
            paragraphLabel: "Your paragraph",
            paragraphPlaceholder: "Write in the language you are learning...",
            wordCount: "{count} / {max} {unit}",
            wordRange: "Write {min}–{max} {unit}",
            quotaLabel: "Gradings today: {used}/{limit}",
            quotaHint: "Each submission uses 1 grading",
            errParaEmpty: "Write something before submitting.",
            errParaShort: "Your paragraph needs at least {min} {unit}.",
            errParaLong: "Your paragraph can have at most {max} {unit}.",
            errQuota: "You've used all {limit} gradings for today. Come back tomorrow.",
            submit: "Submit for grading",
            grading: "Grading...",
            overallScore: "Overall score",
            critGrammar: "Grammar",
            critVocabulary: "Vocabulary",
            critCoherence: "Coherence",
            critCohesion: "Cohesion",
            critTaskAchievement: "On topic",
            issuesTitle: "{count} things to fix",
            noIssues: "No issues found. Well done!",
            issueGrammar: "Grammar",
            issueVocabulary: "Vocabulary",
            issueSpelling: "Spelling",
            issueStyle: "Style",
            rewrittenTitle: "A more natural rewrite",
            writeAnother: "Write another",
            historyButton: "History",
            historyTitle: "Writing history",
            historyClose: "Close",
            historyEmpty: "You have no graded paragraphs yet.",
            historyRetry: "Retry",
            historyLoadError: "Could not load your history.",
            historyOpenError: "Could not open this paragraph.",
            historyScore: "{score}/10",
            historyViewing: "Graded on {date}",
            historyBack: "Back to writing",
            pickTitle: "Writing practice",
            pickDescription: "Choose the language you want to practise writing.",
            pickLanguageLabel: "Practice language",
            startButton: "Start",
            closeButton: "Close",
            changeLanguage: "Change practice language",
            languageNames: { en: "English", ja: "Japanese", zh: "Chinese" },
            levelLabel: "Level",
            level1: "Beginner",
            level2: "Intermediate",
            level3: "Advanced",
        },
    },
};

type LanguageContextType = {
    language: Language;
    toggleLanguage: () => void;
    t: TranslationValue;
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
    const [language, setLanguage] = useState<Language>("vi");

    useEffect(() => {
        try {
            const stored = localStorage.getItem("language") as Language | null;
            if (stored === "vi" || stored === "en") {
                setLanguage(stored);
            } else {
                const browserLang = navigator.language.toLowerCase();
                setLanguage(browserLang.startsWith("vi") ? "vi" : "en");
            }
        } catch {
            // ignore
        }
    }, []);

    useEffect(() => {
        try {
            localStorage.setItem("language", language);
            document.documentElement.lang = language === "vi" ? "vi" : "en";
        } catch {
            // ignore
        }
    }, [language]);

    const toggleLanguage = () => {
        setLanguage((prev) => (prev === "vi" ? "en" : "vi"));
    };

    const value = useMemo(
        () => ({
            language,
            toggleLanguage,
            t: translations[language],
        }),
        [language]
    );

    return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
    const context = useContext(LanguageContext);
    if (!context) {
        throw new Error("useLanguage must be used within a LanguageProvider");
    }
    return context;
}
