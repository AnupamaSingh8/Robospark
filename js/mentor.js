/* ============================================================
   RoboSpark — AI Robotics Mentor ("Sparky AI")
   - Receives live lesson + circuit state + validation errors
   - Gives progressive step-by-step hints (avoids dumping full answers)
   - Explains circuit errors in simple kid-friendly language
   - Suggests appropriate components
   - Age-appropriate safety safeguards
   - Works 100% offline with smart local mentor brain, plus optional
     user-provided API key for live Gemini calls when online.
   ============================================================ */
(function (global) {
  const UNSAFE_WORDS = [
    'wall socket', 'mains', '220v', '240v', '120v', 'ac outlet',
    'stab', 'hurt', 'weapon', 'bomb', 'explosive', 'bypass fuse', 'burn house',
  ];

  let hintLevel = 0;
  let lastLessonId = null;

  function safetyCheck(text) {
    const low = text.toLowerCase();
    for (const w of UNSAFE_WORDS) {
      if (low.includes(w)) {
        return "Whoa there, safety first! ⚡ Sparky only helps with safe, low-voltage (5V–6V) classroom robotics experiments. Let's keep our projects safe and fun — never experiment with wall outlets or dangerous things!";
      }
    }
    return null;
  }

  function describeContext(ctx) {
    const parts = ctx.parts || [];
    const wires = ctx.wires || [];
    const countMap = {};
    for (const p of parts) countMap[p.type] = (countMap[p.type] || 0) + 1;
    const summary = Object.entries(countMap).map(([k, v]) => `${v}× ${k}`).join(', ') || 'no parts yet';
    return { summary, wireCount: wires.length, err: ctx.lastResult && ctx.lastResult.errors ? ctx.lastResult.errors[0] : null };
  }

  function replyLocal(userText, ctx) {
    const guard = safetyCheck(userText);
    if (guard) return guard;

    const q = userText.toLowerCase();
    const info = describeContext(ctx);
    const lesson = ctx.lesson;
    const parts = ctx.parts || [];

    if (lesson && lesson.id !== lastLessonId) {
      lastLessonId = lesson.id;
      hintLevel = 0;
    }

    // Direct request for the full answer -> guide Socratic-style instead!
    if (q.includes('give me the answer') || q.includes('full solution') || q.includes('solve it for me') || q.includes('cheat')) {
      return `I won't spoil the fun by giving the whole answer at once! 😊 Here's your next tiny step instead:\n\n• Right now your bench has: **${info.summary}** and **${info.wireCount} wire(s)**.\n• Try clicking a terminal dot on the **Battery (+)** and tracing where electricity should go first. Ask me for a "hint" anytime!`;
    }

    // Explain current error if user asks why/error/fix/broken
    if (q.includes('error') || q.includes('why') || q.includes('wrong') || q.includes('fix') || q.includes('spark') || q.includes('smoke') || q.includes('burn') || q.includes('not working')) {
      if (info.err) {
        switch (info.err.code) {
          case 'SHORT_CIRCUIT':
            return `🔥 **Short Circuit!** Think of it like electricity taking a super-fast shortcut straight from **Battery (+)** back to **Battery (−)** without doing any work.\n\n**Next step:** Remove the wire jumping directly from + to − and put a part (like a Motor, or Resistor + LED) in between!`;
          case 'OVERVOLTAGE':
            return `⚡ **Too much voltage!** Your part is rated for around **6V**, so a stronger battery overheats it.\n\n**Next step:** Click the **Battery** on your canvas and change its voltage in the **Properties** tab down to **6V**.`;
          case 'OPEN_SWITCH':
            return `🌉 **Open Switch!** Your switch is acting like a raised drawbridge — electricity stops right at the gap.\n\n**Next step:** Click directly on the **Switch body** so it turns green (**CLOSED**), then press **Run**!`;
          case 'LED_NO_RESISTOR':
            return `💡 **Your LED needs a bodyguard!** Without a resistor, 6V pushes too much current straight through the LED.\n\n**Next step:** Drag a **Resistor (220Ω)** from the left library and place it between **Battery (+)** and **LED (+)**.`;
          case 'REVERSE_POLARITY_MCU':
          case 'REVERSE_POLARITY_DRIVER':
            return `🔄 **Wires swapped!** On smart modules, **+** (VIN/VCC) MUST go to Battery (+) and **−** (GND) MUST go to Battery (−). Check those two wires!`;
          case 'NO_BATTERY':
            return `🔋 Every circuit needs a power source! Drag a **Battery Pack** from the **Power** section on the left.`;
          default:
            return `🔌 **Incomplete loop!** Right now electricity can't finish its round trip from **+** back to **−**.\n\n**Next step:** Trace your wires starting at Battery (+). Every terminal along your loop should be connected with no gaps!`;
        }
      }
      if (ctx.lastResult && ctx.lastResult.warnings && ctx.lastResult.warnings.length > 0) {
        const w = ctx.lastResult.warnings[0];
        if (w.code === 'LED_REVERSED') {
          return `💡 **LEDs are one-way streets!** Your LED is connected backward. Try swapping the two wires attached to the LED so **+** points toward Battery (+).`;
        }
        if (w.code === 'REVERSE_POLARITY') {
          return `🔄 Your motor is spinning **backward** because Battery (+) reaches terminal **B** instead of **A**. That's actually super handy when you want a robot to reverse!`;
        }
      }
      return `I don't see an active error yet! Press **Run** so I can inspect your circuit live — right now I see **${info.summary}** with **${info.wireCount} wire(s)**.`;
    }

    // Hint request -> progressive hints without giving full solution immediately
    if (q.includes('hint') || q.includes('help') || q.includes('stuck') || q.includes('next step')) {
      hintLevel++;
      if (lesson) {
        if (hintLevel === 1) {
          return `💡 **Hint 1:** ${lesson.hintSeed}`;
        }
        if (hintLevel === 2) {
          const obj = lesson.objectives[0] || '';
          return `💡 **Hint 2 (One step closer!):** Focus on this objective first:\n👉 *${obj}*\n\nYou currently have ${info.summary}. Try checking if every pin involved has a wire!`;
        }
        hintLevel = 0;
        return `💡 **Concept Guide for "${lesson.title}":**\n${lesson.objectives.map((o, i) => `${i + 1}. ${o}`).join('\n')}\n\nYou can do it! Wire one small link at a time and press **Run** to test.`;
      }
      return `💡 **Free Build Hint:** Start with a **6V Battery**, pick ONE output (like an **LED + 220Ω Resistor** or a **DC Motor**), and make a clean loop from **+** back to **−**!`;
    }

    // Component Q&A / suggestions
    if (q.includes('resistor')) {
      return `〰️ A **Resistor** slows down electrical current — like a tiny speed bump! Always put a **220Ω resistor** in series with an **LED** so 6V doesn't burn it out.`;
    }
    if (q.includes('led')) {
      return `💡 An **LED** glows using very little power and only lets current flow ONE way: **+ (Anode)** toward Battery (+), **− (Cathode)** toward Battery (−). Don't forget a **resistor**!`;
    }
    if (q.includes('ultrasonic')) {
      return `🦇 The **Ultrasonic Sensor** measures distance using sound echoes, just like a bat! Power **VCC/GND** with 6V and connect **SIG → SparkUno S1**.`;
    }
    if (q.includes('ir ') || q.includes('infrared')) {
      return `👁️ The **IR Sensor** shines invisible infrared light to detect black lines or nearby objects! Great for line-following robots.`;
    }
    if (q.includes('breadboard')) {
      return `🧱 On our **Mini Breadboard**, the top rail (**R1-R2-R3**) is connected internally as one shared + strip, and the bottom rail (**B1-B2-B3**) is one shared − strip!`;
    }
    if (q.includes('motor driver') || q.includes('l298')) {
      return `🎛️ The **Motor Driver (L298N)** is the robot's muscle amplifier! Feed **6V Battery → VCC/GND**, connect **M+/M− → DC Motor**, and optionally **SparkUno D1 → SIG**.`;
    }
    if (q.includes('servo')) {
      return `🦾 A **Servo Motor** moves to exact angles (0° to 180°) — awesome for steering wheels or robot arms! Remember to keep it at **6V** (never 12V).`;
    }
    if (q.includes('arduino') || q.includes('sparkuno') || q.includes('microcontroller') || q.includes('brain')) {
      return `🧠 **SparkUno** is our simplified Arduino! Power **VIN/GND** with 6V, read sensors on **S1**, and send commands out through **D1** to a Motor Driver.`;
    }
    if (q.includes('suggest') || q.includes('which part') || q.includes('what should i add')) {
      const types = new Set(parts.map((p) => p.type));
      if (!types.has('battery')) return `Start with a **Battery Pack (6V)** from the **Power** group!`;
      if (types.has('led') && !types.has('resistor')) return `I see an **LED** without a bodyguard — add a **Resistor (220Ω)**!`;
      if (types.has('motor') && !types.has('switch') && !types.has('motor_driver')) return `Try adding a **Switch** to control your motor, or a **Motor Driver** for robot brains!`;
      if (!types.has('ultrasonic') && types.has('mcu')) return `Add an **Ultrasonic Sensor** so your SparkUno brain can sense obstacles!`;
      return `Great combo so far (${info.summary})! Try adding a **Buzzer** for sound alerts, an **LED + Resistor** headlight, or an **Ultrasonic Sensor** to upgrade your rover.`;
    }
    if (q.includes('hello') || q.includes('hi') || q.includes('hey')) {
      return `Hi friend! 👋 I'm **Sparky**, your robotics mentor. Right now I can see **${info.summary}** on your bench. Ask me for a **hint**, ask **"why isn't it working?"**, or ask about any component!`;
    }

    return `Good question! Here's what I see on your workbench: **${info.summary}** (${info.wireCount} wires).\n\nTry asking me:\n• "Give me a hint"\n• "Explain my error"\n• "What is a resistor / ultrasonic / motor driver?"\n• "Suggest a component"`;
  }

  async function ask(userText, ctx) {
    const guard = safetyCheck(userText);
    if (guard) return guard;

    const apiKey = global.RSState.get().aiApiKey;
    if (apiKey && apiKey.trim().length > 10) {
      try {
        const info = describeContext(ctx);
        const sysPrompt = `You are Sparky, a warm, encouraging robotics mentor for school students (ages 9-15). Current lesson: ${ctx.lesson ? ctx.lesson.title : 'Free Build'}. Parts: ${info.summary}. Wires: ${info.wireCount}. Error: ${info.err ? info.err.title + ' - ' + info.err.message : 'none'}. Give short, simple, step-by-step hints (never dump the full solution immediately). Stay 100% safe (only low-voltage 5V-6V classroom robotics).`;
        const resp = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey.trim())}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ role: 'user', parts: [{ text: `${sysPrompt}\n\nStudent asks: ${userText}` }] }],
            }),
          }
        );
        const data = await resp.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) return text;
      } catch (e) {
        // Gracefully fall back to Sparky's local brain
      }
    }
    return replyLocal(userText, ctx);
  }

  global.RSMentor = { ask, replyLocal, safetyCheck };
})(window);
