import React, { useEffect, useRef, useState } from 'react'

const COMBO_ID = 'NZoSHTMLxoe-combo' // Project category dropdown in Capture
const ALIAS = 'projectType' // alias set in the plugin configurator
const CODES = { EPIC: 'EPIC', STRIDES: 'STRIDES', AFGHS: 'AFGHS' } // dropdown label -> option code

const log = (...args) => console.log('[Project type plugin]', ...args)

// Returns null when the dropdown can't be found, '' when nothing is selected.
function readProject() {
    const combo = window.parent.document.getElementById(COMBO_ID)
    if (!combo) return null
    const label = combo.querySelector('.selected-option-label')
    return label ? label.textContent.trim() : ''
}

const Plugin = ({ values = {}, fieldsMetadata = {}, setFieldValue }) => {
    const [project, setProject] = useState(null)
    const [error, setError] = useState('')
    const current = values[ALIAS] || ''
    const timer = useRef()

    useEffect(() => {
        log('loaded. Mapped fields:', Object.keys(fieldsMetadata))
        if (!fieldsMetadata[ALIAS]) {
            log(`no field is mapped to the alias "${ALIAS}"`)
        }
        const read = () => {
            try {
                const label = readProject()
                log(
                    'dropdown:',
                    label === null ? 'not found' : label || '(empty)'
                )
                setProject(label)
            } catch (e) {
                log('cannot read dropdown:', e)
                setError(e.message)
            }
        }
        let observer
        try {
            observer = new window.parent.MutationObserver(() => {
                clearTimeout(timer.current)
                timer.current = setTimeout(read, 100)
            })
            observer.observe(window.parent.document.body, {
                childList: true,
                subtree: true,
                characterData: true,
            })
            read()
        } catch (e) {
            log('cannot access the Capture page:', e)
            setError(e.message)
        }
        return () => {
            clearTimeout(timer.current)
            if (observer) observer.disconnect()
        }
    }, [])

    useEffect(() => {
        // Never clear a saved value just because the dropdown isn't on screen.
        if (project === null) return
        const next = CODES[project] || ''
        if (next !== current) {
            log(
                'setting value to',
                next || '(empty)',
                'was',
                current || '(empty)'
            )
            setFieldValue({ fieldId: ALIAS, value: next })
        }
    }, [project, current, setFieldValue])

    return (
        <div style={{ fontFamily: 'Roboto, sans-serif', fontSize: 14 }}>
            <label htmlFor="project-type">Project type</label>
            <input
                id="project-type"
                type="text"
                readOnly
                value={current}
                placeholder="Select a project"
                style={{
                    display: 'block',
                    boxSizing: 'border-box',
                    width: '100%',
                    marginTop: 4,
                    padding: 8,
                    background: '#f3f5f7',
                    border: '1px solid #a0adba',
                    borderRadius: 3,
                }}
            />
            {error && (
                <p role="alert">Could not read the Project dropdown: {error}</p>
            )}
        </div>
    )
}

export default Plugin
