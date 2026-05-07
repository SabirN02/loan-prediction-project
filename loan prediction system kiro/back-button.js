/**
 * back-button.js
 * Injects a floating back button on every page.
 * Navigates to browser history back, or falls back to a defined page.
 */
(function () {
    // Map of page → where back should go
    const backMap = {
        'index.html':           'dashboard.html',
        'result.html':          'index.html',
        'dashboard.html':       'login.html',
        'admin-login.html':     'login.html',
        'admin-dashboard.html': 'admin-login.html',
        'register.html':        'login.html',
        'login.html':           'register.html',   // back on login = go to register (or hide)
    };

    // Get current page filename
    const page = window.location.pathname.split('/').pop() || 'index.html';

    // Don't show on login page (it's the entry point)
    if (page === 'login.html') return;

    // Create button
    const btn = document.createElement('button');
    btn.id = 'globalBackBtn';
    btn.innerHTML = `
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
             stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M19 12H5"/>
            <path d="M12 19l-7-7 7-7"/>
        </svg>
        <span>Back</span>
    `;

    btn.addEventListener('click', () => {
        if (window.history.length > 1) {
            window.history.back();
        } else {
            const fallback = backMap[page] || 'dashboard.html';
            window.location.href = fallback;
        }
    });

    // Tooltip
    btn.title = 'Go back';

    document.body.appendChild(btn);

    // Inject styles
    const style = document.createElement('style');
    style.textContent = `
        #globalBackBtn {
            position: fixed;
            bottom: 32px;
            left: 32px;
            z-index: 9999;
            display: inline-flex;
            align-items: center;
            gap: 8px;
            padding: 11px 22px;
            background: rgba(8, 8, 8, 0.88);
            color: #d4af37;
            border: 1.5px solid rgba(212, 175, 55, 0.45);
            border-radius: 50px;
            font-family: 'Rajdhani', 'Segoe UI', sans-serif;
            font-size: 0.92em;
            font-weight: 700;
            letter-spacing: 1.2px;
            text-transform: uppercase;
            cursor: pointer;
            backdrop-filter: blur(14px);
            box-shadow: 0 8px 30px rgba(0, 0, 0, 0.5),
                        0 0 0 1px rgba(212, 175, 55, 0.08);
            transition: all 0.3s cubic-bezier(.22,1,.36,1);
            animation: backBtnIn 0.5s cubic-bezier(.22,1,.36,1) both;
            overflow: hidden;
        }

        #globalBackBtn::before {
            content: '';
            position: absolute;
            inset: 0;
            background: linear-gradient(135deg, #d4af37, #f0c040);
            transform: scaleX(0);
            transform-origin: left;
            transition: transform 0.3s ease;
            z-index: 0;
            border-radius: 50px;
        }

        #globalBackBtn svg,
        #globalBackBtn span {
            position: relative;
            z-index: 1;
            transition: color 0.3s, stroke 0.3s;
        }

        #globalBackBtn:hover::before {
            transform: scaleX(1);
        }

        #globalBackBtn:hover {
            color: #000;
            border-color: #d4af37;
            transform: translateY(-3px) translateX(-2px);
            box-shadow: 0 14px 40px rgba(212, 175, 55, 0.4),
                        0 0 0 1px rgba(212, 175, 55, 0.2);
        }

        #globalBackBtn:hover svg {
            stroke: #000;
            animation: arrowSlide 0.4s ease forwards;
        }

        #globalBackBtn:active {
            transform: translateY(-1px);
        }

        @keyframes backBtnIn {
            from { opacity: 0; transform: translateY(20px) translateX(-10px); }
            to   { opacity: 1; transform: translateY(0) translateX(0); }
        }

        @keyframes arrowSlide {
            0%   { transform: translateX(0); }
            40%  { transform: translateX(-5px); }
            100% { transform: translateX(0); }
        }

        /* Hide on very small screens if overlapping content */
        @media (max-width: 480px) {
            #globalBackBtn span { display: none; }
            #globalBackBtn { padding: 11px 14px; }
        }
    `;
    document.head.appendChild(style);
})();
