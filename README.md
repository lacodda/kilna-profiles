# kilna profiles

Profiles for [kilna](https://github.com/lacodda/kilna), a desktop workbench for
content makers. A profile is what a space of kilna is made of: the kinds of work
in it, the axes a work is scored on, the versions and releases it has, and the
skills it asks the assistant for.

kilna ships eight. The ones here stand on those and say only what they do
otherwise.

| Profile | Stands on | What it is for |
| --- | --- | --- |
| [Rap](profiles/rap/profile.json) | Studio | Sixteens, a beat by somebody, features and mixtapes |
| [Tabletop role-playing](profiles/tabletop/profile.json) | Novel | Adventures, encounters and handouts |
| [Video essays](profiles/video-essay/profile.json) | Podcast | A script, a shot list, and what every claim rests on |
| [Letters of a shop](profiles/shop-letters/profile.json) | Newsletter | New things, their stories, and automatic letters |

По-русски: [docs/ru/README.md](docs/ru/README.md).

## Using one

In kilna 1.40 or newer: **New space… → From the registry**. Pick a profile, read
what it brings - and the skills in it, since their text goes to your assistant -
and make the space. The profile stays on your machine as a type of space. When a
newer version comes out here, the same list says so, and what you changed in the
type stays yours.

## Adding yours

1. Fork this repository and make a folder, `profiles/<id>`, in lowercase with
   dashes.
2. In kilna, shape a space until it is right, then **Settings → Profile →
   Export…**. Put the file there as `profile.json`. It holds what differs from the
   shipped profile and nothing else, which is what makes it readable - and what
   lets it take in whatever the shipped one gains later.
3. Write `about.json` beside it:

   ```json
   {
     "version": 1,
     "name": { "en": "Rap", "ru": "Рэп" },
     "description": { "en": "Sixteens, a beat by somebody, features and mixtapes." },
     "author": "your name here",
     "kilna": "1.40",
     "updated_at": "2026-12-26"
   }
   ```

   `kilna` is the oldest version that reads the profile. Words in English are
   needed; the other languages of kilna are welcome.
4. Run `node tools/index.mjs`, which checks both files and writes `index.json`,
   and open a pull request.

To see it in kilna before that, give the folder on your disk as the registry's
address: **New space… → From the registry → Another address…**

To change a profile, raise `version` in its `about.json`: everybody who has it is
offered the new one by that.

### What is taken

- A craft kilna does not serve well yet, or serves in general while yours is
  particular. A profile that renames three words is better kept to yourself.
- Skills written in your own words. Each says **when** a person needs it, and
  asks for one thing.
- No skill that sends the assistant to an address, tells it to run something, or
  asks it to keep anything from the person.
- No names of living artists as an instruction to sound like them.

What each field of a profile means is in the
[reference](https://lacodda.github.io/kilna/reference/profile-document/).

## A registry of your own

kilna reads any address that serves an `index.json` like the one here: a
repository on GitHub, a site over https, or a folder. A studio can keep its
profiles where only it can reach them.

## License

MIT. A profile sent here is given under it.
