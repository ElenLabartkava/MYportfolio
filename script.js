
      // Theme Config Controller
      let currentTheme = "cappuccino";

      function toggleTheme() {
        const body = document.body;
        const themeLabel = document.getElementById("theme-label");

        if (currentTheme === "cappuccino") {
          body.classList.add("theme-obsidian");
          themeLabel.innerText = "Linen Sand";
          currentTheme = "obsidian";
          updateShaderColor(0.9, 0.75, 0.34); // Transition shader color to Liquid Gold
        } else {
          body.classList.remove("theme-obsidian");
          themeLabel.innerText = "Obsidian Gold";
          currentTheme = "cappuccino";
          updateShaderColor(0.17, 0.58, 0.48); // Transition shader color to Emerald/Teal
        }
      }

      // Custom Volumetric Cursor aura tracking logic
      const cursorRing = document.getElementById("custom-cursor-ring");
      const cursorAura = document.getElementById("custom-cursor-aura");

      let mouseX = window.innerWidth / 2;
      let mouseY = window.innerHeight / 2;
      let auraX = mouseX;
      let auraY = mouseY;

      window.addEventListener("mousemove", (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;

        // Instantly translate center cursor dot
        cursorRing.style.left = `${mouseX}px`;
        cursorRing.style.top = `${mouseY}px`;
      });

      // Loop to smoothly interpolate (lerp) the glass ring aura
      function updateCursorAura() {
        let dx = mouseX - auraX;
        let dy = mouseY - auraY;

        // Damping coefficient for that elegant lagging feel
        auraX += dx * 0.12;
        auraY += dy * 0.12;

        cursorAura.style.left = `${auraX}px`;
        cursorAura.style.top = `${auraY}px`;

        requestAnimationFrame(updateCursorAura);
      }
      updateCursorAura();

      // Magnify cursor over clickable elements
      const clickables = document.querySelectorAll("a, button, .reveal-item");
      clickables.forEach((item) => {
        item.addEventListener("mouseenter", () => {
          cursorRing.style.width = "24px";
          cursorRing.style.height = "24px";
          cursorRing.style.backgroundColor = "var(--accent-color)";
          cursorRing.style.mixBlendMode = "difference";
          cursorAura.style.width = "60px";
          cursorAura.style.height = "60px";
          cursorAura.style.borderColor = "var(--accent-color)";
        });
        item.addEventListener("mouseleave", () => {
          cursorRing.style.width = "10px";
          cursorRing.style.height = "10px";
          cursorRing.style.backgroundColor = "var(--text-main)";
          cursorRing.style.mixBlendMode = "normal";
          cursorAura.style.width = "40px";
          cursorAura.style.height = "40px";
          cursorAura.style.borderColor = "var(--text-main)";
        });
      });

      const canvas = document.getElementById("webgl-canvas");
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(
        45,
        window.innerWidth / window.innerHeight,
        0.1,
        100,
      );
      camera.position.z = 7;

      const renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        antialias: true,
        alpha: true,
      });
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

      // Vertex shader modeling fluid physical morphs on the torus knot geometry
      const vertexShader = `
            uniform float u_time;
            uniform vec2 u_mouse;
            varying vec3 vNormal;
            varying vec3 vViewPosition;
            varying vec2 vUv;

            void main() {
                vNormal = normalize(normalMatrix * normal);
                vUv = uv;
                
                // Displacement waves running down the geometry
                vec3 newPos = position;
                float wave = sin(position.y * 3.5 + u_time * 1.5) * 0.08;
                float waveX = cos(position.x * 3.5 + u_time * 1.5) * 0.08;
                
                newPos += normal * (wave + waveX);
                
                vec4 modelViewPosition = modelViewMatrix * vec4(newPos, 1.0);
                vViewPosition = -modelViewPosition.xyz;
                gl_Position = projectionMatrix * modelViewPosition;
            }
        `;

      // Fragment shader rendering high-end chromatic glass dispersion and fresnel glow
      const fragmentShader = `
            uniform float u_time;
            uniform vec3 u_color;
            varying vec3 vNormal;
            varying vec3 vViewPosition;
            varying vec2 vUv;

            void main() {
                vec3 normal = normalize(vNormal);
                vec3 viewDir = normalize(vViewPosition);

                // Volumetric Fresnel glow simulator
                float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 3.0);
                
                // Chromatic shifts running along the normals
                float rOffset = sin(u_time * 1.2) * 0.15;
                float gOffset = cos(u_time * 1.5) * 0.15;

                vec3 glassColor = u_color;
                glassColor.r += fresnel * (0.85 + rOffset);
                glassColor.g += fresnel * (0.55 + gOffset);
                glassColor.b += fresnel * 0.95;

                gl_FragColor = vec4(glassColor, 0.35 + fresnel * 0.65);
            }
        `;

      // Shader Uniforms matching initial teal aesthetic
      const shaderUniforms = {
        u_time: { value: 0 },
        u_mouse: { value: new THREE.Vector2(0.5, 0.5) },
        u_color: { value: new THREE.Color(0.17, 0.58, 0.48) }, // Default Wellness Emerald/Teal
      };

      // Highly complex Torus Knot for cinematic luxury representation
      const geometry = new THREE.TorusKnotGeometry(1.3, 0.48, 180, 24);
      const material = new THREE.ShaderMaterial({
        vertexShader: vertexShader,
        fragmentShader: fragmentShader,
        uniforms: shaderUniforms,
        transparent: true,
        depthWrite: false,
        blending: THREE.NormalBlending,
      });

      const crystalKnot = new THREE.Mesh(geometry, material);
      scene.add(crystalKnot);

      // Smooth mouse target trackers
      const targetMouse = new THREE.Vector2(0.5, 0.5);
      window.addEventListener("mousemove", (e) => {
        targetMouse.x = e.clientX / window.innerWidth;
        targetMouse.y = 1.0 - e.clientY / window.innerHeight;
      });

      // Dynamic transition for Shader color properties
      function updateShaderColor(r, g, b) {
        let colorObj = shaderUniforms.u_color.value;
        gsap.to(colorObj, {
          r: r,
          g: g,
          b: b,
          duration: 1.2,
          ease: "power2.out",
        });
      }

      // Render loop
      const clock = new THREE.Clock();
      function animate() {
        requestAnimationFrame(animate);
        const elapsedTime = clock.getElapsedTime();

        shaderUniforms.u_time.value = elapsedTime;

        // Lerping mouse targets for fluid motion
        shaderUniforms.u_mouse.value.x +=
          (targetMouse.x - shaderUniforms.u_mouse.value.x) * 0.08;
        shaderUniforms.u_mouse.value.y +=
          (targetMouse.y - shaderUniforms.u_mouse.value.y) * 0.08;

        // Rotation parameters
        crystalKnot.rotation.y = elapsedTime * 0.2;
        crystalKnot.rotation.x = elapsedTime * 0.08;

        renderer.render(scene, camera);
      }
      animate();

      // Handle canvas resizing
      window.addEventListener("resize", () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
      });

      const revealItems = document.querySelectorAll(".reveal-item");
      const revealContainer = document.getElementById("reveal-container");
      const revealImage = document.getElementById("reveal-image");

      revealItems.forEach((item) => {
        item.addEventListener("mouseenter", () => {
          const imgUrl = item.getAttribute("data-img");
          revealImage.src = imgUrl;
          gsap.to(revealContainer, {
            opacity: 1,
            scale: 1,
            rotation: 0,
            duration: 0.5,
            ease: "power3.out",
          });
        });

        item.addEventListener("mousemove", (e) => {
          // Tracking coordinates to floating offset card
          gsap.to(revealContainer, {
            left: e.clientX + 20,
            top: e.clientY - 180,
            duration: 0.3,
            ease: "power2.out",
          });
        });

        item.addEventListener("mouseleave", () => {
          gsap.to(revealContainer, {
            opacity: 0,
            scale: 0.8,
            rotation: -5,
            duration: 0.5,
            ease: "power3.in",
          });
        });
      });

      const navLinks = document.querySelectorAll(".nav-link, .silk-trigger");
      const silkPath = document.getElementById("silk-path");

      navLinks.forEach((link) => {
        link.addEventListener("click", (e) => {
          e.preventDefault();
          const targetId = link.getAttribute("href");

          // Morphing liquid curve timeline
          const tl = gsap.timeline({
            onComplete: () => {
              window.location.hash = targetId;
              // Morphing exit path back to sky
              gsap.to(silkPath, {
                attr: { d: "M 0 100 L 100 100 L 100 100 Q 50 100 0 100 Z" },
                duration: 0.6,
                ease: "power3.in",
                onComplete: () => {
                  // Reset to top
                  silkPath.setAttribute(
                    "d",
                    "M 0 0 L 100 0 L 100 0 Q 50 0 0 0 Z",
                  );
                },
              });
            },
          });

          tl.to(silkPath, {
            attr: { d: "M 0 0 L 100 0 L 100 100 Q 50 100 0 100 Z" },
            duration: 0.6,
            ease: "power3.out",
          });
        });
      });

      // Console Quiz Flow Engine
      let selectedPath = "";

      function quizNext(pathValue) {
        selectedPath = pathValue;
        document.getElementById("step-1").classList.add("hidden");
        document.getElementById("step-2").classList.remove("hidden");
        document.getElementById("quiz-step-label").innerText = "STEP 02/02";
      }

      function quizResult(scentValue) {
        document.getElementById("step-2").classList.add("hidden");
        document.getElementById("quiz-step-label").innerText =
          "ATELIER MATCH RESOLVED";

        const resultBox = document.getElementById("step-result");
        const title = document.getElementById("quiz-result-title");
        const body = document.getElementById("quiz-result-body");

        resultBox.classList.remove("hidden");

        if (selectedPath === "active" && scentValue === "fresh") {
          title.innerText = "The Vake Linen Flow";
          body.innerText =
            "Chogan Sweet Matcha extract paired with an unbuttoned linen shirt over a form-fitting activewear set. Clean, light, and perfectly matched to morning movement.";
        } else if (selectedPath === "active" && scentValue === "rich") {
          title.innerText = "The Autumn Trail Wood";
          body.innerText =
            "Chogan Sweet Cherry No. 356 paired with a casual, off-the-shoulder linen sleeve drape. Deep, rich cherry and soft almond notes that warm up post-workout rest stops.";
        } else if (selectedPath === "focus" && scentValue === "fresh") {
          title.innerText = "The Clean Code Library";
          body.innerText =
            "Chogan Organic Green Tea Extract paired with crisp linen cuffs. Keep the sharp, focus-inducing citrus notes resting on your wrists for long React sessions.";
        } else {
          title.innerText = "The Obsidian Baccarat";
          body.innerText =
            "Chogan Baccarat Rouge (30% essence concentration) matched with clean, dark-palette structures. Deep saffron and cedar notes to romanticize structural engineering.";
        }
      }

      function quizReset() {
        document.getElementById("step-result").classList.add("hidden");
        document.getElementById("step-2").classList.add("hidden");
        document.getElementById("step-1").classList.remove("hidden");
        document.getElementById("quiz-step-label").innerText = "STEP 01/02";
        selectedPath = "";
      }

      // Contact Inquire Form Submission Logic
      function handleInquiry(e) {
        e.preventDefault();
        const name = document.getElementById("name-input").value;

        const toast = document.getElementById("toast");
        const toastMessage = document.getElementById("toast-message");

        toastMessage.innerText = `Brief logged from ${name}!`;
        toast.classList.remove("translate-y-20", "opacity-0");
        toast.classList.add("translate-y-0", "opacity-100");

        setTimeout(() => {
          toast.classList.remove("translate-y-0", "opacity-100");
          toast.classList.add("translate-y-20", "opacity-0");
        }, 4000);

        e.target.reset();
      }