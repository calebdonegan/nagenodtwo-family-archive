export const cmsConfig = `backend:
  name: github
  repo: calebdonegan/nagenodtwo-family-archive
  branch: main
  site_domain: www.nagenodtwo.com
  base_url: https://www.nagenodtwo.com
  auth_endpoint: api/auth

media_folder: public/uploads
public_folder: /uploads

publish_mode: editorial_workflow

collections:
  - name: posts
    label: Posts
    folder: content/posts
    create: true
    extension: mdx
    format: frontmatter
    slug: "{{year}}-{{month}}-{{day}}-{{slug}}"
    fields:
      - label: Title
        name: title
        widget: string
      - label: Date
        name: date
        widget: datetime
        date_format: YYYY-MM-DD
        time_format: false
        format: YYYY-MM-DD
      - label: Excerpt
        name: excerpt
        widget: text
        required: false
      - label: Photo Gallery
        name: images
        widget: image
        required: false
        hint: Upload or select multiple images at once for this post gallery.
        allow_multiple: true
        media_library:
          config:
            multiple: true
            max_files: 200
      - label: Body
        name: body
        widget: markdown
        required: false
        modes:
          - raw
        default_mode: raw
`;
