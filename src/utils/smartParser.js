/**
 * Smart Parser "AI" for Hebrew Text
 * Extracts: date, priority, and category from natural language.
 */

export const parseVoiceCommand = (text) => {
    let cleanText = text;
    const result = {
        text: '',
        dueDate: null,
        priority: 'low',
        category: 'general',
        myDayDate: null
    };

    const lower = text.toLowerCase();

    // --- 1. Priority Parsing ---
    if (text.includes('דחוף') || text.includes('חשוב') || text.includes('בהול')) {
        result.priority = 'high';
        // Remove keywords from text
        cleanText = cleanText.replace(/דחוף|חשוב|בהול/g, '').trim();
    }

    // --- 2. Category Parsing ---
    const categories = {
        'shopping': ['לקנות', 'קניות', 'סופר', 'מצרכים'],
        'work': ['עבודה', 'פגישה', 'מייל', 'דו"ח', 'לקוח'],
        'personal': ['אישי', 'בית', 'משפחה'],
        'health': ['רופא', 'תור', 'תרופות', 'מרפאה'],
        'study': ['ללמוד', 'שיעורי בית', 'מבחן', 'אוניברסיטה']
    };

    for (const [catKey, keywords] of Object.entries(categories)) {
        if (keywords.some(kw => text.includes(kw))) {
            result.category = catKey;
            break; // Stop after first match
        }
    }


    // --- 4. Date/Time Parsing (Enhanced) ---
    const now = new Date();
    let targetDate = null;
    let extractedTime = null; // { hours: 9, minutes: 0 } default

    // Date keywords
    if (text.includes('מחר')) {
        targetDate = new Date(now);
        targetDate.setDate(now.getDate() + 1);
        cleanText = cleanText.replace(/מחר/g, '');
    } else if (text.includes('מחרתיים')) {
        targetDate = new Date(now);
        targetDate.setDate(now.getDate() + 2);
        cleanText = cleanText.replace(/מחרתיים/g, '');
    } else if (text.includes('היום')) {
        targetDate = new Date(now);
        result.myDayDate = now.toDateString();
        cleanText = cleanText.replace(/היום/g, '');
    } else if (text.includes('שבוע הבא')) {
        targetDate = new Date(now);
        targetDate.setDate(now.getDate() + 7);
        cleanText = cleanText.replace(/שבוע הבא/g, '');
    }

    // Days of Week Parsing
    const daysOfWeek = {
        'ביום ראשון': 0, 'יום ראשון': 0,
        'ביום שני': 1, 'יום שני': 1,
        'ביום שלישי': 2, 'יום שלישי': 2,
        'ביום רביעי': 3, 'יום רביעי': 3,
        'ביום חמישי': 4, 'יום חמישי': 4,
        'ביום שישי': 5, 'יום שישי': 5,
        'ביום שבת': 6, 'יום שבת': 6
    };

    for (const [dayKey, dayIndex] of Object.entries(daysOfWeek)) {
        if (text.includes(dayKey)) {
            targetDate = new Date(now);
            const currentDay = now.getDay();
            let distance = dayIndex - currentDay;
            if (distance <= 0) distance += 7; // Next occurrence
            targetDate.setDate(now.getDate() + distance);

            // Remove from text
            const regex = new RegExp(dayKey, 'g');
            cleanText = cleanText.replace(regex, '');
            break; // Handle first found day
        }
    }

    // Time Parsing
    // Map Hebrew numbers to integers
    const hebrewNumbers = {
        'אחת': 1, 'שתיים': 2, 'שלוש': 3, 'ארבע': 4, 'חמש': 5,
        'שש': 6, 'שבע': 7, 'שמונה': 8, 'תשע': 9, 'עשר': 10,
        'אחת עשרה': 11, 'שתים עשרה': 12
    };

    // Regex for "at [time]" -> "בשעה 5", "ב 5", "ב-5", "ב חמש"
    const timeRegex = /(?:בשעה|ב-|ב)\s*(\d{1,2}|אחת עשרה|שתים עשרה|אחת|שתיים|שלוש|ארבע|חמש|שש|שבע|שמונה|תשע|עשר)(?::(\d{2}))?/;
    const timeMatch = text.match(timeRegex);

    if (timeMatch) {
        let hour = 0;
        let minute = 0;

        const rawHour = timeMatch[1];
        const rawMinute = timeMatch[2];

        // Parse Hour
        if (hebrewNumbers[rawHour]) {
            hour = hebrewNumbers[rawHour];
        } else {
            hour = parseInt(rawHour, 10);
        }

        // Parse Minute
        if (rawMinute) {
            minute = parseInt(rawMinute, 10);
        } else if (text.includes('וחצי')) {
            minute = 30;
            cleanText = cleanText.replace(/וחצי/g, '');
        } else if (text.includes('ורבע')) {
            minute = 15;
            cleanText = cleanText.replace(/ורבע/g, '');
        }

        // AM/PM Context Heuristics
        // If hour is smal (1-11) and "evening/afternoon" implies PM, or default to PM for 1-7 (common meeting times) unless "morning" stated
        const isEvening = text.includes('בערב') || text.includes('אחר הצהריים') || text.includes('צהריים');
        const isMorning = text.includes('בבוקר') || text.includes('לפני הצהריים');

        if (isEvening && hour < 12) {
            hour += 12;
        } else if (!isEvening && !isMorning) {
            // Default "Smart" Logic: 
            // If user says "at 5", usually means 17:00 (work day). "at 8" could be 20:00 or 08:00. 
            // Let's assume generic 1-6 is PM, 7-11 is AM?
            // "Meeting at 5" -> 17:00. "Meeting at 9" -> 09:00.
            if (hour >= 1 && hour <= 6) hour += 12;
        }

        // Clean up time-of-day keywords
        cleanText = cleanText.replace(/בבוקר|בצהריים|אחר הצהריים|בערב|בלילה/g, '').trim();

        extractedTime = { hours: hour, minutes: minute };

        // Cleanup time string from text
        cleanText = cleanText.replace(timeRegex, '');
    }

    // Cleanup extra spaces
    result.text = cleanText.replace(/\s+/g, ' ').trim();

    if (targetDate || extractedTime) {
        if (!targetDate) targetDate = new Date(now); // Default to today if only time given

        // Set time
        const hours = extractedTime ? extractedTime.hours : 9; // Default 09:00 if no time
        const minutes = extractedTime ? extractedTime.minutes : 0;

        targetDate.setHours(hours, minutes, 0, 0);

        // Handle case where time has passed today? (User says "at 8" at 10am -> maybe tomorrow? Keeping simple for now)

        const offset = targetDate.getTimezoneOffset() * 60000;
        const localISOTime = (new Date(targetDate - offset)).toISOString().slice(0, 16);
        result.dueDate = localISOTime;
    }

    return result;
};
