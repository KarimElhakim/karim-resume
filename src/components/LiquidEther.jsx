import { useEffect, useRef } from 'react'
import './LiquidEther.css'
import { ComponentPerformanceTracker } from '../utils/performanceMonitor'
import { componentCoordinator } from '../utils/componentCoordinator'

const LiquidEther = ({
  colors = ['#5227FF', '#FF9FFC', '#B19EEF'],
  mouseForce = 20,
  cursorSize = 100,
  isViscous = false,
  viscous = 30,
  iterationsViscous = 32,
  iterationsPoisson = 32,
  resolution = 0.5,
  isBounce = false,
  autoDemo = true,
  autoSpeed = 0.5,
  autoIntensity = 2.2,
  takeoverDuration = 0.25,
  autoResumeDelay = 3000,
  autoRampDuration = 0.6
}) => {
  const canvasRef = useRef(null)
  const animationFrameRef = useRef(null)
  const trackerRef = useRef(new ComponentPerformanceTracker('LiquidEther'))
  const componentRef = useRef({ name: 'LiquidEther' })
  
  // Register with component coordinator
  useEffect(() => {
    componentCoordinator.registerComponent('LiquidEther', componentRef.current);
    return () => {
      componentCoordinator.unregisterComponent('LiquidEther');
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d', { alpha: true })
    let animationId

    // Helper function to get full document height - accessible throughout component
    const getFullDocumentHeight = () => {
      return Math.max(
        document.documentElement.scrollHeight,
        document.documentElement.offsetHeight,
        document.body.scrollHeight,
        document.body.offsetHeight,
        window.innerHeight
      )
    }

    // Fix canvas sizing for crisp rendering and full document coverage
    const pixelRatio = window.devicePixelRatio || 1
    let resizeTimeout
    
    const resizeCanvas = () => {
      clearTimeout(resizeTimeout)
      resizeTimeout = setTimeout(() => {
        const width = window.innerWidth
        // Use full document height, not just viewport
        const height = getFullDocumentHeight()
        
        // Set actual canvas size accounting for pixel ratio
        canvas.width = width * pixelRatio
        canvas.height = height * pixelRatio
        
        // Scale context to match pixel ratio for crisp rendering
        ctx.scale(pixelRatio, pixelRatio)
        
        // Set CSS size to match display size - full document height
        canvas.style.width = width + 'px'
        canvas.style.height = height + 'px'
        
        // Update the container to full document height
        const container = canvas.parentElement
        if (container) {
          container.style.height = height + 'px'
          container.style.minHeight = height + 'px'
        }
      }, 150)
    }
    
    // Initial resize
    resizeCanvas()
    
    // Resize on window resize
    window.addEventListener('resize', resizeCanvas, { passive: true })
    
    // Resize on scroll to handle dynamic content
    window.addEventListener('scroll', resizeCanvas, { passive: true })
    
    // Also watch for DOM changes that might affect document height
    const resizeObserver = new ResizeObserver(() => {
      resizeCanvas()
    })
    resizeObserver.observe(document.body)
    resizeObserver.observe(document.documentElement)

    // Adaptive particle count - increased for more visual impact
    const isMobile = window.innerWidth < 768
    const isLowEnd = navigator.hardwareConcurrency && navigator.hardwareConcurrency < 4
    const particleCount = isMobile ? 25 : isLowEnd ? 40 : 60 // Increased for more visual presence

    // Initialize particles array
    const particles = []

    // Use full document dimensions for particle initialization
    const initialWidth = window.innerWidth
    const initialHeight = getFullDocumentHeight()
    
    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * initialWidth,
        y: Math.random() * initialHeight,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        radius: Math.random() * 4 + 3, // Larger particles (3-7px instead of 2-5px)
        color: colors[Math.floor(Math.random() * colors.length)]
      })
    }

    let mouseX = initialWidth / 2
    let mouseY = initialHeight / 2
    let lastFrameTime = performance.now()

    const handleMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect()
      mouseX = e.clientX - rect.left
      mouseY = e.clientY - rect.top
    }

    // Optimized animation loop - LiquidEther can be throttled if needed
    const animate = (currentTime) => {
      // Check with component coordinator - LiquidEther can be throttled for SplashCursor
      if (!componentCoordinator.shouldUpdate('LiquidEther')) {
        animationId = requestAnimationFrame(animate);
        return;
      }
      
      // Minimal tracking overhead - only in dev mode
      if (import.meta.env.DEV) {
        trackerRef.current.startUpdate();
      }
      const deltaTime = currentTime - lastFrameTime
      lastFrameTime = currentTime

      // Use full document dimensions for clearing and drawing
      const displayWidth = window.innerWidth
      const displayHeight = getFullDocumentHeight()

      // Clear canvas efficiently - use full document height
      ctx.clearRect(0, 0, displayWidth, displayHeight)

      particles.forEach((particle, i) => {
        // Mouse interaction
        const dx = mouseX - particle.x
        const dy = mouseY - particle.y
        const distanceSq = dx * dx + dy * dy // Use squared distance to avoid sqrt
        const distance = Math.sqrt(distanceSq)
        const force = mouseForce / (distance + 1)

        if (distance < cursorSize) {
          particle.vx += (dx / distance) * force * 0.01
          particle.vy += (dy / distance) * force * 0.01
        }

        // Update position
        particle.x += particle.vx
        particle.y += particle.vy

        // Bounce off edges - use full document dimensions
        const fullWidth = window.innerWidth
        const fullHeight = getFullDocumentHeight()
        
        if (isBounce) {
          if (particle.x < 0 || particle.x > fullWidth) particle.vx *= -1
          if (particle.y < 0 || particle.y > fullHeight) particle.vy *= -1
        } else {
          if (particle.x < 0) particle.x = fullWidth
          if (particle.x > fullWidth) particle.x = 0
          if (particle.y < 0) particle.y = fullHeight
          if (particle.y > fullHeight) particle.y = 0
        }

        // Viscous damping
        if (isViscous) {
          particle.vx *= (100 - viscous) / 100
          particle.vy *= (100 - viscous) / 100
        }

        // Draw connections - increased distance and opacity for more visibility
        const maxConnectionDist = isMobile ? 150 : 200 // Increased connection distance
        const maxConnectionDistSq = maxConnectionDist * maxConnectionDist
        
        // Batch line drawing for better performance
        ctx.beginPath()
        let hasLines = false
        
        for (let j = i + 1; j < particles.length; j++) {
          const otherParticle = particles[j]
          const dx = particle.x - otherParticle.x
          const dy = particle.y - otherParticle.y
          const distSq = dx * dx + dy * dy

          if (distSq < maxConnectionDistSq) {
            const dist = Math.sqrt(distSq)
            const alpha = (1 - dist / maxConnectionDist) * 0.8 // Increased from 0.5 to 0.8
            
            if (alpha > 0.1) { // Lower threshold to show more connections
              ctx.globalAlpha = alpha
              ctx.strokeStyle = particle.color
              ctx.lineWidth = 1.5 // Slightly thicker lines
              ctx.moveTo(particle.x, particle.y)
              ctx.lineTo(otherParticle.x, otherParticle.y)
              hasLines = true
            }
          }
        }
        
        if (hasLines) {
          ctx.stroke()
        }

        // Draw particle - more visible
        ctx.beginPath()
        ctx.fillStyle = particle.color
        ctx.globalAlpha = 1.0 // Full opacity for particles
        ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2)
        ctx.fill()
        
        // Add glow effect to particles
        ctx.shadowBlur = 10
        ctx.shadowColor = particle.color
        ctx.beginPath()
        ctx.arc(particle.x, particle.y, particle.radius * 0.6, 0, Math.PI * 2)
        ctx.fill()
        ctx.shadowBlur = 0
      })

      if (import.meta.env.DEV) {
        trackerRef.current.endUpdate();
      }
      
      animationId = requestAnimationFrame(animate)
    }

    animate()
    window.addEventListener('mousemove', handleMouseMove, { passive: true })

    return () => {
      // Clean up ALL event listeners to prevent memory leaks
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('resize', resizeCanvas)
      window.removeEventListener('scroll', resizeCanvas)
      
      // Disconnect resize observer
      if (resizeObserver) {
        resizeObserver.disconnect()
      }
      
      // Cancel animation frame
      if (animationId) {
        cancelAnimationFrame(animationId)
        animationId = null
      }
      
      // Clear timeout
      if (resizeTimeout) {
        clearTimeout(resizeTimeout)
        resizeTimeout = null
      }
      
      // Clear canvas context
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height)
      }
    }
  }, [colors, mouseForce, cursorSize, isViscous, viscous, isBounce])

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100%',
        minHeight: '100vh',
        pointerEvents: 'none',
        zIndex: 0,
        overflow: 'hidden'
      }}
    >
      <canvas
        ref={canvasRef}
        className="liquid-ether"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          opacity: 0.7, // Increased from 0.4 to 0.7 for more visibility
          mixBlendMode: 'screen',
          willChange: 'contents',
          transform: 'translateZ(0)',
          backfaceVisibility: 'hidden',
          imageRendering: 'crisp-edges'
        }}
      />
    </div>
  )
}

export default LiquidEther

