use boa_engine::{
    builtins::promise::PromiseState, js_string, property::Attribute, Context, Module, Source,
};

fn check(expression: &str) {
    let mut context = Context::default();
    let module = Module::parse(
        Source::from_bytes(include_str!("../color.js")),
        None,
        &mut context,
    )
    .unwrap();
    let evaluation = module.load_link_evaluate(&mut context);
    context.run_jobs().unwrap();
    let state = evaluation.state();
    assert!(
        matches!(state, PromiseState::Fulfilled(_)),
        "{expression}: {state:?}"
    );
    let exports = module.namespace(&mut context);
    context
        .register_global_property(js_string!("colors"), exports, Attribute::empty())
        .unwrap();
    let script = format!(
        "const {{ parseColor, contrast, blend, harmony, hsl, fromHsl }} = colors; ({expression})"
    );
    let result = context.eval(Source::from_bytes(&script)).unwrap();
    assert_eq!(result.as_boolean(), Some(true), "{expression}");
}

#[test]
fn parses_shorthand_and_rgb_and_rejects_invalid_colors() {
    check("parseColor('#abc') === '#AABBCC'");
    check("parseColor('rgb(255, 0, 16)') === '#FF0010'");
    check("['rgb(256,0,0)', 'rgb(1,2,3)bad', '#12345', 'bad color'].every(v => parseColor(v) === null)");
}

#[test]
fn contrast_is_symmetric_and_has_known_endpoints() {
    check("contrast('#000000', '#FFFFFF') === 21");
    check("contrast('#ABCDEF', '#ABCDEF') === 1");
    check("contrast('#123456', '#654321') === contrast('#654321', '#123456')");
}

#[test]
fn pairs_rank_each_slot_once_and_keep_the_palette_intact() {
    check(
        "(() => {
        const swatches = Object.freeze(['#FFFFFF', '#777777', '#000000', '#AB0011', '#888888']);
        const pairs = colors.palettePairs(swatches);
        return pairs.length === 10 && pairs[0].text === 2 && pairs[0].background === 0
          && pairs[0].ratio === 21
          && pairs.every(({text, background, ratio}, i) => text !== background
             && ratio === contrast(swatches[text], swatches[background])
             && (!i || ratio <= pairs[i-1].ratio))
          && new Set(pairs.map(p => [p.text,p.background].sort().join('-'))).size === 10;
    })()",
    );
    check("colors.palettePairs(Array(5).fill('#AABBCC')).filter(p => p.ratio === 1).length === 10");
}

#[test]
fn labels_never_round_failures_up_and_swatch_ink_keeps_contrast() {
    check("colors.ratioLabel(4.4999) === '4.49:1' && colors.ratioLabel(4.5) === '4.50:1'");
    check("colors.ratioLabel(6.9999) === '6.99:1' && colors.ratioLabel(3) === '3.00:1'");
    check(
        "Array.from({length:256}, (_,v) => colors.hex([v,v,v]))
        .every(bg => contrast(bg, colors.ink(bg)) >= 4.5)",
    );
}

#[test]
fn blends_normal_multiply_and_screen() {
    check("blend('#000000', '#FFFFFF', .5, 'normal') === '#808080'");
    check("blend('#FF0000', '#00FF00', 1, 'multiply') === '#000000'");
    check("blend('#FF0000', '#00FF00', 1, 'screen') === '#FFFF00'");
}

#[test]
fn harmony_handles_hue_boundaries_and_hsl_round_trips() {
    check(
        "['analogous', 'complementary', 'monochrome', 'triadic', 'split', 'square'].every(mode => {
        const colors = harmony('#FE1010', mode);
        return colors.length === 5 && colors.every(c => parseColor(c) === c);
    })",
    );
    check("fromHsl(...hsl('#37A0D2')) === '#37A0D2'");
}
